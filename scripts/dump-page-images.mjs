const S = "https://www.couponsnoor.com";
const logo = "https://gwqtzjqmvrcrvchqdvdi.supabase.co/storage/v1/object/public/store-logos/stores/c715ef94-8a71-4e74-8b86-b17bf825523b.webp";
const urls = [
  `${S}/images/logo?w=132&src=${encodeURIComponent(logo)}`,
  `${S}/images/coupons/ghym-discount-code.webp`,
  `${S}/images/coupons/darnastore1-discount-code.webp`,
];
for (const u of urls) {
  const res = await fetch(u, { headers: { "User-Agent": "Googlebot-Image/1.0" } });
  const h = (k) => res.headers.get(k);
  const len = (await res.arrayBuffer()).byteLength;
  console.log(`\n${u.slice(0, 110)}\n  status=${res.status} type=${h("content-type")} bytes=${len}\n  x-robots-tag=${h("x-robots-tag")}\n  cache-control=${h("cache-control")}\n  last-modified=${h("last-modified")} etag=${h("etag")} age=${h("age")} x-vercel-cache=${h("x-vercel-cache")}`);
}
const robots = await (await fetch(`${S}/robots.txt`)).text();
console.log("\nROBOTS:\n" + robots.slice(0, 600));
