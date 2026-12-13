import { createHash } from "node:crypto";
const S = "https://www.couponsnoor.com";
const get = (u) => fetch(u, { headers: { "User-Agent": "Googlebot/2.1" } });
const sm = await (await get(`${S}/sitemap.xml`)).text();
let urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const subs = urls.filter((u) => u.endsWith(".xml"));
for (const s of subs) urls.push(...[...(await (await get(s)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const pages = urls.filter((u) => /\/store\//.test(u) && !u.endsWith(".xml"));
console.log("pages", pages.length);
const act = pages.filter((u) => /actan|اكتان/i.test(decodeURIComponent(u)));
console.log("ACTAN PAGES", act);
for (const u of act) {
  const html = await (await get(u)).text();
  console.log("\n==", u, html.length);
  console.log("og:image", html.match(/property="og:image" content="([^"]+)"/)?.[1]);
  console.log("imgs", [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]));
  console.log("all image-ish urls", [...new Set([...html.matchAll(/(?:https?:\/\/[^"'\s\\]+|\/images\/[^"'\s\\]+)\.(?:webp|png|jpe?g)[^"'\s\\]*/g)].map((m) => m[0]))]);
  console.log("sunsand mentions", (html.match(/sun|الشمس/gi) || []).length);
}
// duplicate-image detection across all store/coupon pages' main image
const byHash = new Map();
for (const u of pages) {
  try {
    const html = await (await get(u)).text();
    const og = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    if (!og || !/\/images\/coupons\//.test(og)) continue;
    const buf = Buffer.from(await (await get(og)).arrayBuffer());
    const h = createHash("sha1").update(buf).digest("hex").slice(0, 10);
    const slug = decodeURIComponent(u).split("/store/")[1].split("/")[0];
    const file = og.split("/").pop().split("?")[0];
    (byHash.get(h) || byHash.set(h, []).get(h)).push({ slug, file, u });
  } catch (e) { console.log("err", u, e.message); }
}
for (const [h, l] of byHash) if (l.length > 1) console.log("DUP", h, JSON.stringify(l.map((x) => `${x.slug}->${x.file}`)));
