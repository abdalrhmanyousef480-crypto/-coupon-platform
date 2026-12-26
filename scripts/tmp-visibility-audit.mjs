import { chromium } from "playwright";
const b = await chromium.launch();
for (const w of [390, 1366]) {
  const g = await b.newPage({ viewport: { width: w, height: w === 390 ? 844 : 768 } });
  const bad = []; g.on("pageerror", e => bad.push("ERR " + e.message.slice(0, 200))); g.on("response", r => { if (r.status() >= 400) bad.push(r.status() + " " + r.url().slice(0, 160)); });
  await g.goto("https://www.couponsnoor.com/?v=" + Date.now(), { waitUntil: "load" });
  for (let y = 0; y < 6000; y += 500) { await g.mouse.wheel(0, 500); await g.waitForTimeout(200); }
  await g.waitForTimeout(1500);
  console.log("RES", w, JSON.stringify(await g.evaluate(() => ({
    sw: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight, dark: document.documentElement.className.includes("dark"),
    h1: document.querySelector("h1").textContent, h2: [...document.querySelectorAll("main h2")].map(e => e.innerText + ":" + e.clientHeight),
    tags: [...document.querySelectorAll(".tag-rail li:not([aria-hidden])")].map(e => e.innerText.replace(/\n/g, " ") + " " + e.style.transform),
    tickets: [...document.querySelectorAll(".ticket")].map(e => e.innerText.replace(/\n/g, " | ")),
    shelves: [...document.querySelectorAll('main a[href^="/category/"]')].map(e => e.innerText.replace(/\n/g, " ") + " <- " + [...e.closest("li").querySelectorAll("img,[role=img]")].map(i => i.alt || i.getAttribute("aria-label")).join(" / ")),
    broken: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src.slice(0, 140)), title: document.title, canon: document.querySelector("link[rel=canonical]")?.href
  })))));
  if (w === 390) { await g.evaluate(() => scrollTo(0, 0)); await g.locator(".ticket-stub").first().click(); await g.waitForTimeout(500); console.log("COPY", await g.locator(".ticket-stub").first().innerText());
    await g.fill('main input[name="q"], main form input', "نون"); await g.waitForTimeout(2500); console.log("SEARCH", (await g.locator("main form").first().evaluate(e => e.parentElement.innerText)).slice(0, 200)); }
  console.log("BAD", JSON.stringify(bad)); await g.close();
}
await b.close();
