// READ-ONLY SEO audit of the live site (temporary, not for merge).
const BASE = "https://www.couponsnoor.com";
const UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 SEOAudit/1.0";
const GB = "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const out = (k, v) => console.log(`##${k} ${typeof v === "string" ? v : JSON.stringify(v)}`);
async function get(url, ua = UA) {
  const t0 = Date.now();
  try {
    const r = await fetch(url, { headers: { "user-agent": ua, "accept-language": "ar" }, redirect: "manual" });
    const ttfb = Date.now() - t0;
    const body = r.status === 200 ? await r.text() : "";
    return { status: r.status, loc: r.headers.get("location"), h: Object.fromEntries(r.headers), body, ttfb };
  } catch (e) { return { status: 0, err: String(e), body: "", h: {}, ttfb: 0 }; }
}
const attr = (tag, n) => { const m = tag.match(new RegExp(`${n}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i")); return m ? (m[2] ?? m[3]) : null; };
function parse(html) {
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]?.trim() || null;
  const metas = [...html.matchAll(/<meta\s[^>]*>/gi)].map((m) => m[0]);
  const meta = (name) => { for (const t of metas) { if ((attr(t, "name") || attr(t, "property")) === name) return attr(t, "content"); } return null; };
  const links = [...html.matchAll(/<link\s[^>]*>/gi)].map((m) => m[0]);
  const canonTag = links.find((t) => attr(t, "rel") === "canonical");
  const canonical = canonTag ? attr(canonTag, "href") : null;
  const hreflang = links.filter((t) => attr(t, "rel") === "alternate" && attr(t, "hreflang")).map((t) => attr(t, "hreflang"));
  const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => m[1].replace(/<[^>]+>/g, "").trim());
  const types = new Set();
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === "object") { if (o["@type"]) [].concat(o["@type"]).forEach((t) => types.add(t)); Object.values(o).forEach(walk); } };
      walk(JSON.parse(m[1]));
    } catch { types.add("INVALID_JSON"); }
  }
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const internal = [...html.matchAll(/<a\s[^>]*href=("([^"]*)"|'([^']*)')/gi)].map((m) => m[2] ?? m[3]).filter((h) => h.startsWith("/") && !h.startsWith("//")).length;
  return { title, desc: meta("description"), robots: meta("robots"), canonical, hreflang, h1s, ld: [...types], ogImage: meta("og:image"), textLen: text.length, internal, bytes: html.length };
}
// 1. host/protocol redirects
for (const v of ["http://couponsnoor.com/", "https://couponsnoor.com/", "http://www.couponsnoor.com/", `${BASE}/store`]) {
  const r = await get(v); out("REDIR", { url: v, status: r.status, loc: r.loc });
}
// 2. robots + extras
const rb = await get(`${BASE}/robots.txt`);
out("ROBOTS_STATUS", rb.status);
console.log(rb.body.split("\n").slice(0, 40).map((l) => "##ROBOTS " + l).join("\n"));
for (const p of ["/llms.txt", "/favicon.ico", "/icon"]) { const r = await get(BASE + p); out("EXTRA", { p, status: r.status, ct: r.h["content-type"] }); }
// 3. sitemap
const sm = await get(`${BASE}/sitemap.xml`);
out("SITEMAP_STATUS", { status: sm.status, bytes: sm.body.length, ct: sm.h["content-type"] });
const urls = [...sm.body.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
out("SITEMAP_URLS", urls.length);
out("SITEMAP_IMAGES", (sm.body.match(/<image:loc>/g) || []).length);
const kind = (u) => (u.includes("/coupon/") ? "coupon" : u.includes("/store/") ? "store" : u.includes("/category/") ? "category" : u.includes("/blog/") ? "article" : "static");
const counts = {};
urls.forEach((u) => (counts[kind(u)] = (counts[kind(u)] || 0) + 1));
out("SITEMAP_BY_KIND", counts);
// 4. crawl all
const rows = [];
let i = 0;
async function worker() {
  while (i < urls.length) {
    const u = urls[i++];
    const r = await get(u);
    const p = r.status === 200 ? parse(r.body) : {};
    rows.push({ url: u, kind: kind(u), status: r.status, loc: r.loc, ttfb: r.ttfb, cache: r.h["x-vercel-cache"], xr: r.h["x-robots-tag"], ...p });
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
const by = (f) => rows.reduce((a, r) => { const k = f(r); a[k] = (a[k] || 0) + 1; return a; }, {});
out("STATUS", by((r) => r.status));
out("CACHE", by((r) => r.cache || "none"));
out("NON200", rows.filter((r) => r.status !== 200).slice(0, 30).map((r) => [r.status, r.url, r.loc]));
const ok = rows.filter((r) => r.status === 200);
const self = (r) => { try { const c = new URL(r.canonical, BASE); const u = new URL(r.url); return c.origin + c.pathname.replace(/\/$/, "") === u.origin + u.pathname.replace(/\/$/, ""); } catch { return false; } };
out("CANON_NOT_SELF", ok.filter((r) => !self(r)).slice(0, 25).map((r) => [r.url, r.canonical]));
out("NOINDEX", ok.filter((r) => /noindex/i.test(r.robots || "") || /noindex/i.test(r.xr || "")).map((r) => r.url).slice(0, 40));
out("NO_TITLE", ok.filter((r) => !r.title).map((r) => r.url).slice(0, 20));
const dupe = (f) => { const m = {}; ok.forEach((r) => { const k = f(r); if (k) (m[k] ||= []).push(r.url); }); return Object.entries(m).filter(([, v]) => v.length > 1).map(([k, v]) => [k, v.length, v.slice(0, 3)]); };
out("DUP_TITLES", dupe((r) => r.title).slice(0, 25));
out("DUP_DESC", dupe((r) => r.desc).slice(0, 25));
const len = (a) => { const s = a.slice().sort((x, y) => x - y); return { min: s[0], p50: s[Math.floor(s.length / 2)], p90: s[Math.floor(s.length * 0.9)], max: s[s.length - 1] }; };
for (const k of ["store", "coupon", "category", "article", "static"]) {
  const g = ok.filter((r) => r.kind === k);
  if (!g.length) continue;
  out("KIND_" + k, { n: g.length, titleLen: len(g.map((r) => (r.title || "").length)), descLen: len(g.map((r) => (r.desc || "").length)), textLen: len(g.map((r) => r.textLen)), ttfb: len(g.map((r) => r.ttfb)), internal: len(g.map((r) => r.internal)), noH1: g.filter((r) => !r.h1s.length).length, multiH1: g.filter((r) => r.h1s.length > 1).length, noLD: g.filter((r) => !r.ld.length).length, ldTypes: [...new Set(g.flatMap((r) => r.ld))], noOg: g.filter((r) => !r.ogImage).length, hreflang: g.filter((r) => r.hreflang.length).length });
}
out("THIN_TEXT_LT_1200", ok.filter((r) => r.textLen < 1200).map((r) => [r.url, r.textLen]).slice(0, 30));
out("SHORT_DESC_LT_70", ok.filter((r) => (r.desc || "").length < 70).map((r) => [r.url, (r.desc || "").length]).slice(0, 20));
out("SAMPLES", ["static", "store", "coupon", "category", "article"].flatMap((k) => ok.filter((r) => r.kind === k).slice(0, 2)).map((r) => ({ url: r.url, title: r.title, desc: r.desc, h1: r.h1s, canonical: r.canonical, robots: r.robots, ld: r.ld, og: r.ogImage, text: r.textLen })));
// 5. Googlebot vs normal UA
const sample = ["static", "store", "coupon", "category"].flatMap((k) => ok.filter((r) => r.kind === k).slice(0, 3)).map((r) => r.url);
for (const u of sample) { const a = await get(u), g = await get(u, GB); out("GBOT", { u, normal: [a.status, a.body.length], googlebot: [g.status, g.body.length] }); }
// 6. home links
const home = await get(BASE + "/");
const hl = [...home.body.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]);
out("HOME_LINKS", { total: hl.length, stores: hl.filter((h) => h.startsWith("/store/")).length, categories: hl.filter((h) => h.startsWith("/category/")).length });
const inSitemap = new Set(urls.map((u) => new URL(u).pathname));
out("HOME_LINKS_NOT_IN_SITEMAP", [...new Set(hl)].filter((h) => !inSitemap.has(h) && (h.startsWith("/store/") || h.startsWith("/category/") || h.startsWith("/blog/"))).slice(0, 20));
