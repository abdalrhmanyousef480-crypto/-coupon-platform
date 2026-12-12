// One-off diagnostic: list every image URL a store page exposes (img/srcset/og/json-ld/preload).
const SITE = "https://www.couponsnoor.com";
const wanted = (process.env.PAGES || "ghym,khz,kha,darna,barl").split(",");
const get = async (u) => (await fetch(u, { headers: { "User-Agent": "couponsnoor-dump/1.0" } })).text();
const xml = await get(`${SITE}/sitemap.xml`);
const urls = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
const stores = urls.filter((u) => /\/store\/[^/]+$/.test(new URL(u).pathname));
console.log("store pages in sitemap:", stores.length);
console.log("slugs containing khz/kha/gh/darna:", stores.filter((u) => /khz|khan|ghym|darna|renza|rnz/.test(u)).join("\n  "));
const targets = urls.filter((u) => /\/store\/ghym(\/|$)|\/store\/[^/]*(khz|khan)[^/]*$|\/store\/darnastore1$/.test(u));
for (const u of targets) {
  const html = await get(u);
  const set = new Set();
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    const src = /\ssrc=["']([^"']+)["']/i.exec(tag)?.[1];
    const alt = /\salt=["']([^"']*)["']/i.exec(tag)?.[1] ?? "";
    const w = /\swidth=["']?(\d+)/i.exec(tag)?.[1] ?? "";
    if (src) set.add(`IMG w=${w} alt="${alt.slice(0, 40)}" ${src}`);
  }
  for (const m of html.matchAll(/<meta\b[^>]*(?:og:image|twitter:image)[^>]*>/gi)) set.add("META " + m[0].slice(0, 220));
  for (const m of html.matchAll(/<link\b[^>]*rel=["']preload["'][^>]*as=["']image["'][^>]*>/gi)) set.add("PRELOAD " + m[0].slice(0, 220));
  for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    for (const x of m[1].matchAll(/"(?:image|logo|thumbnailUrl)"\s*:\s*"([^"]+)"/g)) set.add("JSONLD " + x[1]);
  }
  console.log(`\n=== ${u}  (html ${html.length} bytes)`);
  [...set].forEach((l) => console.log("  " + l));
}
