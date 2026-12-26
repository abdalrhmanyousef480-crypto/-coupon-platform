import { chromium } from "playwright";
const b = await chromium.launch();
for (const [u, w] of [["/", 390], ["/", 1366], ["/store/iherb", 390], ["/stores", 390], ["/blog", 390]]) {
  const c = await b.newContext({ viewport: { width: w, height: 800 }, colorScheme: "dark" }); const g = await c.newPage();
  const bad = []; g.on("pageerror", e => bad.push("ERR " + e.message.slice(0, 150))); g.on("response", r => { if (r.status() >= 400) bad.push(r.status() + " " + r.url().slice(0, 140)); });
  await g.goto("https://www.couponsnoor.com" + u + "?v=" + Date.now(), { waitUntil: "load" }); await g.waitForTimeout(1200);
  const armed = await g.evaluate(() => document.querySelectorAll('[data-state="waiting"]').length);
  for (let i = 0; i < 16; i++) { await g.mouse.wheel(0, 450); await g.waitForTimeout(250); }
  await g.waitForTimeout(2000);
  console.log("RES", u, w, "armed", armed, JSON.stringify(await g.evaluate(() => ({ left: document.querySelectorAll('[data-state]').length, sw: document.documentElement.scrollWidth, dark: document.documentElement.classList.contains("dark"), accent: getComputedStyle(document.documentElement).getPropertyValue("--c-accent"), footer: getComputedStyle(document.querySelector("footer")).backgroundColor, h1: document.querySelector("h1")?.textContent, threads: document.querySelectorAll('[data-reveal="thread"]').length, broken: [...document.images].filter(i => i.complete && !i.naturalWidth).length }))), "BAD", JSON.stringify(bad));
  await c.close();
}
await b.close();
