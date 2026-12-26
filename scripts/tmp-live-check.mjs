import { chromium } from "playwright";
const L = (...a) => console.log("@@", "LIVE", ...a); const B = "https://www.couponsnoor.com";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 698 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, permissions: ["clipboard-read", "clipboard-write"] });
const page = async (u) => { const p = await ctx.newPage(); p.er = []; p.on("pageerror", (e) => p.er.push(String(e).slice(0, 150))); await p.goto(B + u, { waitUntil: "load" }); await p.waitForTimeout(1200); return p; };
let p = await page("/"); const i = p.locator("main input[name=q]").first();
for (const q of ["اروشي", "ايهيرب", "درعة"]) { await i.fill(""); await i.pressSequentially(q, { delay: 40 }); await p.waitForTimeout(2500); L("search", q, await p.evaluate(() => JSON.stringify([getComputedStyle(document.querySelector("main input[name=q]")).color, ...[...document.querySelectorAll("main form + div li")].map((e) => e.innerText.replace(/\n/g, " / "))])), p.er); }
for (const q of ["اروشي", "درعة", "DGK0899"]) { p = await page("/coupons?q=" + encodeURIComponent(q)); L("coupons?q", q, await p.evaluate(() => JSON.stringify([...document.querySelectorAll("main article")].slice(0, 4).map((e) => e.innerText.replace(/\n/g, " / ").slice(0, 90)))), p.er); }
p = await page("/"); await p.locator("button[aria-controls=mobile-nav-drawer]").click(); await p.waitForTimeout(700); L("menu", await p.evaluate(() => document.getElementById("mobile-nav-drawer").innerText.replace(/\n+/g, " / ")), p.er);
for (const u of ["/store/arushi", "/store/swytr", "/store/almatar", "/store/nouvona", "/store/roshin", "/store/eseven-store", "/store/mtrw-brazyl-or-metro-brazil", "/store/bolt", "/store/iherb"]) {
  p = await page(u); L("store", u, await p.evaluate(() => JSON.stringify({ h1: document.querySelector("h1").textContent, title: document.title, bottoms: [...document.querySelectorAll("article[id]")].map((e) => Math.round(e.getBoundingClientRect().bottom)), codes: [...document.querySelectorAll("article[id] span[dir=ltr]")].map((e) => e.textContent + (e.scrollWidth <= e.parentElement.clientWidth ? "" : " CUT")), over: document.documentElement.scrollWidth, broken: [...document.images].filter((x) => x.complete && !x.naturalWidth).length })), p.er);
  await p.screenshot({ path: "/tmp/t/out/" + u.split("/").pop() + ".png" }); const c = p.locator("article[id] button").last(); await c.click(); await p.waitForTimeout(300); L("copied", u, await p.evaluate(() => navigator.clipboard.readText()));
}
let ga = 0; p = await ctx.newPage(); p.on("request", (r) => { if (r.url().includes("googletagmanager.com/gtag")) ga++; }); await p.goto(B + "/stores", { waitUntil: "load" }); const g0 = ga; await p.waitForTimeout(5500); L("gtag at load", g0, "after 5.5s", ga);
const r = await fetch(B + "/llms.txt"); L("llms", (await r.text()).includes("](https"));
await b.close();
