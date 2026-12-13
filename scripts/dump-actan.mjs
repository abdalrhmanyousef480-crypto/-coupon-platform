import { writeFileSync, mkdirSync } from "node:fs";
const S = "https://www.couponsnoor.com";
const get = (u) => fetch(u, { headers: { "User-Agent": "Googlebot/2.1" } });
mkdirSync("out", { recursive: true });
const sm = await (await get(`${S}/sitemap.xml`)).text();
let urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const s of urls.filter((u) => u.endsWith(".xml"))) urls.push(...[...(await (await get(s)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const pick = urls.filter((u) => /\/store\//.test(u) && /actan|sun|sand|shams|rimal|%D8%A7%D9%84%D8%B4%D9%85%D8%B3/i.test(u));
console.log("PICK", pick);
let i = 0;
for (const u of pick) {
  const html = await (await get(u)).text();
  console.log(u, "title:", html.match(/<title>([^<]*)/)?.[1]);
  const imgs = [...new Set([...html.matchAll(/https:\/\/www\.couponsnoor\.com\/images\/coupons\/[^"'\s\\<]+/g)].map((m) => m[0]))];
  console.log(" coupon images in html:", imgs);
  for (const im of imgs) { const b = Buffer.from(await (await get(im)).arrayBuffer()); writeFileSync(`out/${i++}-${im.split("/").pop().split("?")[0]}`, b); }
}
