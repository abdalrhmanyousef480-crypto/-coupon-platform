const S = "https://www.couponsnoor.com";
const get = (u) => fetch(u, { headers: { "User-Agent": "Googlebot/2.1" } });
const sm = await (await get(`${S}/sitemap.xml`)).text();
let urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const s of urls.filter((u) => u.endsWith(".xml"))) urls.push(...[...(await (await get(s)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
console.log("SLUGS", [...new Set(urls.filter((u) => /\/store\//.test(u)).map((u) => decodeURIComponent(u).split("/store/")[1].split("/")[0]))].join(","));
const b = Buffer.from(await (await get(`${S}/images/coupons/actan-discount-code.webp`)).arrayBuffer());
console.log("ACTANBYTES", b.length);
console.log("B64START\n" + b.toString("base64") + "\nB64END");
// is there any page whose HTML contains WFE15?
let n = 0;
for (const u of urls.filter((u) => /\/store\//.test(u))) { try { const h = await (await get(u)).text(); if (/WFE15/.test(h)) console.log("WFE15 in", u); } catch {} n++; }
console.log("scanned", n);
