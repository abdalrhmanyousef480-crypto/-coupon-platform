import lighthouse, { desktopConfig } from "lighthouse";
import * as cl from "chrome-launcher";
const P = process.env.P, url = "https://www.couponsnoor.com" + P;
const L = (...a) => console.log("@@", P, ...a);
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
async function run(cfg) {
  const c = await cl.launch({ chromeFlags: ["--headless=new", "--no-sandbox"] });
  const r = await lighthouse(url, { port: c.port, output: "json", logLevel: "error" }, cfg);
  await c.kill(); return r.lhr;
}
const K = ["first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift", "speed-index", "server-response-time", "total-byte-weight"];
async function set(name, cfg, n) {
  const rs = []; for (let i = 0; i < n; i++) rs.push(await run(cfg));
  const s = (k) => med(rs.map((r) => Math.round((r.categories[k]?.score ?? 0) * 100)));
  L(name, "perf", s("performance"), rs.map((r) => Math.round(r.categories.performance.score * 100)).join("/"), "a11y", s("accessibility"), "bp", s("best-practices"), "seo", s("seo"), "|", K.map((k) => k.split("-").map((w) => w[0]).join("") + "=" + Math.round(med(rs.map((r) => r.audits[k]?.numericValue ?? 0)) * 1000) / 1000).join(" "));
  return rs;
}
const m = await set("MOBILE", undefined, 3); await set("DESKTOP", desktopConfig, 1);
const r = m[1];
for (const [id, a] of Object.entries(r.audits)) {
  if (a.score === null || a.score >= 0.9 || a.scoreDisplayMode === "informative" || a.scoreDisplayMode === "notApplicable") continue;
  L("ISSUE", id, a.score, a.displayValue || "", a.metricSavings ? JSON.stringify(a.metricSavings) : "");
  const items = a.details?.items || [];
  for (const it of items.slice(0, 5)) L("    ", JSON.stringify(it, (k, v) => (["boundingRect", "path", "lhId", "type", "polyfills"].includes(k) ? undefined : typeof v === "string" ? v.slice(0, 200) : v)).slice(0, 620));
}
try { const q = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&category=performance&url=${encodeURIComponent(url)}`); const j = await q.json(); L("PSI", q.status, j.lighthouseResult ? Math.round(j.lighthouseResult.categories.performance.score * 100) : j.error?.message?.slice(0, 120), JSON.stringify(j.loadingExperience?.metrics || {}).slice(0, 300)); } catch (e) { L("PSI", String(e)); }
