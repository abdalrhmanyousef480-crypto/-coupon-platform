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
const m = await set("MOBILE", undefined, 7); for (const r of m) L("RUN", Math.round(r.categories.performance.score*100), "tbt", Math.round(r.audits["total-blocking-time"].numericValue), "bench", r.environment.benchmarkIndex, JSON.stringify((r.audits["long-tasks"]?.details?.items||[]).slice(0,6).map(t=>[t.url.split("/").pop().slice(0,30),Math.round(t.startTime),Math.round(t.duration)])), "gtag", (r.audits["network-requests"].details.items||[]).some(x=>x.url.includes("gtag")));
