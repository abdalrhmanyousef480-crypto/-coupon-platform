import { execSync } from "child_process"; execSync("npx playwright install --with-deps webkit", { stdio: "ignore" }); execSync("npm i pngjs", { stdio: "ignore" });
const { webkit, devices } = await import("playwright"); const { PNG } = (await import("pngjs")).default;
const b = await webkit.launch();
const top = (buf) => { const p = PNG.sync.read(buf), m = {}; for (let i = 0; i < p.data.length; i += 16) { const k = [p.data[i], p.data[i + 1], p.data[i + 2]].join(","); m[k] = (m[k] || 0) + 1; } return Object.entries(m).sort((a, c) => c[1] - a[1]).slice(0, 2).map(x => x[0]); };
for (const u of ["/", "/stores", "/store/iherb"]) for (const dark of [0, 1]) {
  const c = await b.newContext({ ...devices["iPhone 15"], colorScheme: "dark" }); const g = await c.newPage(); await g.goto("https://www.couponsnoor.com" + u); await g.waitForTimeout(1500);
  if (dark) await g.evaluate(() => document.documentElement.classList.add("dark"));
  const o = {}; for (const [n, s] of [["hero", ".hero-paper"], ["ribbon", ".ribbon"], ["stub", ".ticket-stub"], ["btn", ".btn-primary"], ["footer", "footer"]]) { const l = g.locator(s).first(); if (await l.count()) { await l.scrollIntoViewIfNeeded().catch(() => {}); await g.waitForTimeout(1500); const css = await l.evaluate(e => getComputedStyle(e).backgroundColor); const px = await l.screenshot({ timeout: 8000 }).then(top).catch(() => "?"); o[n] = css + " px " + px; } }
  console.log("RES", u, dark ? "dark" : "light", JSON.stringify(o)); await c.close();
}
await b.close();
