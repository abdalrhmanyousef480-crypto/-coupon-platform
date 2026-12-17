// READ-ONLY content-uniqueness audit of the live site (temporary, not for merge).
const BASE = "https://www.couponsnoor.com";
const UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 SEOAudit/1.0";
const out = (k, v) => console.log(`##${k} ${typeof v === "string" ? v : JSON.stringify(v)}`);
const sm = await (await fetch(`${BASE}/sitemap.xml`, { headers: { "user-agent": UA } })).text();
const urls = [...sm.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => u.includes("/store/"));
out("N_STORE_URLS", urls.length);
const pages = [];
let i = 0;
async function w() {
  while (i < urls.length) {
    const u = urls[i++];
    const h = await (await fetch(u, { headers: { "user-agent": UA } })).text();
    const main = (h.match(/<main[\s\S]*?<\/main>/i) || [h])[0];
    const text = main.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, " ").replace(/\s+/g, " ").trim();
    pages.push({ u, text });
  }
}
await Promise.all(Array.from({ length: 6 }, w));
const sh = (t) => { const w = t.split(" "); const s = new Set(); for (let k = 0; k + 5 <= w.length; k++) s.add(w.slice(k, k + 5).join(" ")); return s; };
pages.forEach((p) => (p.sh = sh(p.text)));
const df = new Map();
pages.forEach((p) => p.sh.forEach((s) => df.set(s, (df.get(s) || 0) + 1)));
const N = pages.length;
const rows = pages.map((p) => {
  const total = p.sh.size; let shared = 0, uniq = 0;
  p.sh.forEach((s) => { const c = df.get(s); if (c >= N * 0.3) shared++; if (c === 1) uniq++; });
  return { u: p.u.replace(BASE, ""), words: p.text.split(" ").length, sharedPct: Math.round((shared / total) * 100), uniqPct: Math.round((uniq / total) * 100) };
});
const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
out("PAGES", N);
out("MEDIAN_WORDS", med(rows.map((r) => r.words)));
out("MEDIAN_SHARED_TEMPLATE_PCT", med(rows.map((r) => r.sharedPct)));
out("MEDIAN_UNIQUE_PCT", med(rows.map((r) => r.uniqPct)));
out("LOWEST_UNIQUE", rows.sort((a, b) => a.uniqPct - b.uniqPct).slice(0, 12));
out("HIGHEST_UNIQUE", rows.sort((a, b) => b.uniqPct - a.uniqPct).slice(0, 5));
// pairwise nearest-neighbour similarity
let worst = [];
for (let a = 0; a < N; a++) { let best = 0, bj = -1; for (let b = 0; b < N; b++) { if (a === b) continue; let inter = 0; const [x, y] = pages[a].sh.size < pages[b].sh.size ? [pages[a].sh, pages[b].sh] : [pages[b].sh, pages[a].sh]; x.forEach((s) => { if (y.has(s)) inter++; }); const j = inter / (pages[a].sh.size + pages[b].sh.size - inter); if (j > best) { best = j; bj = b; } } worst.push([pages[a].u.replace(BASE, ""), pages[bj].u.replace(BASE, ""), Math.round(best * 100)]); }
worst.sort((a, b) => b[2] - a[2]);
out("NEAREST_NEIGHBOUR_JACCARD_TOP", worst.slice(0, 8));
out("NN_MEDIAN_PCT", med(worst.map((w) => w[2])));
