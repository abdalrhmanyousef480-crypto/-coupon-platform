import { chromium } from "playwright";
const B = "https://www.couponsnoor.com", b = await chromium.launch();
const bg = (p) => p.evaluate(() => [document.documentElement.classList.contains("dark"), getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector("h1")).color]);
for (const scheme of ["light", "dark"]) {
  const c = await b.newContext({ colorScheme: scheme, viewport: { width: 390, height: 844 }, locale: "ar-SA", userAgent: "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 CouponsNoorSelfAudit/1.0" });
  await c.addInitScript(() => localStorage.setItem("cn_internal", "1"));
  const p = await c.newPage(); const err = []; p.on("console", (m) => m.type() === "error" && err.push(m.text().slice(0, 160))); p.on("pageerror", (e) => err.push("PE " + e.message.slice(0, 160)));
  await p.goto(B + "/", { waitUntil: "load" }); await p.waitForTimeout(2500); console.log("##T " + JSON.stringify([scheme, "first", await bg(p)]));
  await p.screenshot({ path: `out/${scheme}-home.png` });
  await p.click('button[aria-label="تبديل الوضع الداكن والفاتح"]'); await p.waitForTimeout(400); console.log("##T " + JSON.stringify([scheme, "after click", await bg(p)]));
  for (const u of ["/store/bolt", "/coupons", "/blog/why-discount-code-not-working-saudi"]) { await p.goto(B + u, { waitUntil: "load" }); await p.waitForTimeout(1500); console.log("##T " + JSON.stringify([scheme, u, await bg(p)])); await p.screenshot({ path: `out/${scheme}-${u.split("/")[1]}.png` }); }
  await p.click('button[aria-controls="mobile-nav-drawer"]'); await p.waitForTimeout(500); await p.screenshot({ path: `out/${scheme}-menu.png` });
  console.log("##T " + JSON.stringify([scheme, "errors", err])); await c.close();
}
await b.close(); process.exit(0);
