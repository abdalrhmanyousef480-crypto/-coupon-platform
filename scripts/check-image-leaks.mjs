// Checks that every store page exposes only images we want Google Images to pick.
// Run: node scripts/check-image-leaks.mjs [siteUrl] [maxPages]
//
// LEAK  = a logo <img> (should be a CSS background) or an indexable image that can replace the coupon card in Google Images
//         (raw store-logo / favicon / optimizer URL in <img>, og:image, twitter:image
//         or JSON-LD image/logo). Exit code 1 when any is found.
// BROKEN = the coupon card image URL is not fetchable (non-200, not an image) or is
//         sent with noindex/none/noimageindex. Exit code 1.
// NOCARD = the page has no coupon card image (default site OG image only): the card
//         is still missing, e.g. generation stuck. Reported, does not fail the run.
// FOREIGN = the page's generated card belongs to another store (file name is not
//         <this-store-slug>-discount-code*), or two different stores serve byte-identical
//         card images. Google then shows the wrong store's picture. Exit code 1.

import { createHash } from "node:crypto";
const SITE = (process.argv[2] || process.env.SITE_URL || "https://www.couponsnoor.com").replace(/\/$/, "");
const MAX_PAGES = Number(process.argv[3] || process.env.MAX_PAGES || 400);

// Allowed image URL shapes (path only, same host or relative).
const OK_PATHS = [
  /^\/images\/coupons\//, // generated coupon cards
  /^\/images\/logo(\?|$)/, // logo proxy (X-Robots-Tag: noimageindex)
  /^\/store\/[^/]+(\/coupon\/[^/]+)?\/card-image(\?|$)/, // historical card images (kept by design, 301 to the current card)
  /^\/api\/store-logo\//, // official logo route (X-Robots-Tag: noimageindex)
  /^\/opengraph-image/, // default site OG image
  /^\/icon(\?|$)/,
  /^\/_next\/static\//,
];

const BAD_HINTS = [
  /\/storage\/v1\/object\/public\/store-logos\//,
  /google\.com\/s2\/favicons/,
  /\/_next\/image\?/,
];

export function toPath(url, site = SITE) {
  try {
    const u = new URL(url, site + "/");
    const sameHost = u.origin === new URL(site).origin;
    return { sameHost, path: u.pathname + u.search, href: u.href };
  } catch {
    return null;
  }
}

export function classify(url, site = SITE) {
  if (!url || url.startsWith("data:")) return "ok";
  const p = toPath(url, site);
  if (!p) return "ok";
  if (BAD_HINTS.some((r) => r.test(p.href))) return "leak";
  if (p.sameHost && OK_PATHS.some((r) => r.test(p.path))) return "ok";
  // Anything else on our host or elsewhere is an image Google may pick: report it.
  return "other";
}

function collectJsonLdImages(node, out) {
  if (Array.isArray(node)) return node.forEach((n) => collectJsonLdImages(n, out));
  if (!node || typeof node !== "object") return;
  for (const [k, v] of Object.entries(node)) {
    if ((k === "image" || k === "logo" || k === "thumbnailUrl" || k === "contentUrl") && typeof v === "string") out.push(v);
    else if ((k === "image" || k === "logo") && Array.isArray(v)) v.forEach((x) => typeof x === "string" && out.push(x));
    else collectJsonLdImages(v, out);
  }
}

export function analyzeHtml(html, site = SITE) {
  const found = [];
  for (const m of html.matchAll(/<img\b[^>]*?\ssrc=["']([^"']+)["']/gi)) found.push({ where: "img", url: m[1].replace(/&amp;/g, "&") });
  for (const m of html.matchAll(/<meta\b[^>]*?(?:property|name)=["'](og:image|twitter:image)["'][^>]*?content=["']([^"']+)["']/gi))
    found.push({ where: m[1], url: m[2].replace(/&amp;/g, "&") });
  for (const m of html.matchAll(/<meta\b[^>]*?content=["']([^"']+)["'][^>]*?(?:property|name)=["'](og:image|twitter:image)["']/gi))
    found.push({ where: m[2], url: m[1].replace(/&amp;/g, "&") });
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const imgs = [];
      collectJsonLdImages(JSON.parse(m[1]), imgs);
      imgs.forEach((url) => found.push({ where: "json-ld", url }));
    } catch {
      /* ignore invalid JSON-LD here; another audit covers it */
    }
  }
  // Store/coupon pages draw logos as CSS backgrounds. A logo <img> (logo proxy up to
  // 256px, or the official logo route) is a second image Google could pick for the page.
  const isLogoImg = (f) =>
    f.where === "img" &&
    (/\/api\/store-logo\//.test(f.url) || (/\/images\/logo\?/.test(f.url) && Number(/[?&]w=(\d+)/.exec(f.url)?.[1] || 0) < 512));
  // A raw storage logo URL anywhere in the HTML source (e.g. the RSC payload of a client
  // component) is read by Google as an image of the page, even when no <img> uses it.
  const rawSeen = new Set();
  for (const m of html.matchAll(/https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/store-logos\/stores\/[^"'\\\s<>)]+|https:\/\/www\.google\.com\/s2\/favicons\?[^"'\\\s<>)]+/g)) {
    if (!rawSeen.has(m[0])) { rawSeen.add(m[0]); found.push({ where: "html-source", url: m[0] }); }
  }
  const leaks = found.filter((f) => f.where === "html-source" || classify(f.url, site) === "leak" || isLogoImg(f));
  const others = found.filter((f) => classify(f.url, site) === "other");
  // og:image is the default site image only => the coupon card is missing.
  const og = found.find((f) => f.where === "og:image");
  const noCard = !og || /\/opengraph-image(\?|$)/.test(toPath(og.url, site)?.path || "");
  return { leaks, others, noCard, card: noCard || !og ? null : toPath(og.url, site)?.href || null };
}

// The coupon card is the image we WANT in Google Images: it must be fetchable and indexable.
/** A generated card (/images/coupons/<file>) must be named after the page's own store. */
export function foreignCard(pageUrl, cardUrl) {
  const store = decodeURIComponent(new URL(pageUrl).pathname.split("/")[2] || "");
  const m = new URL(cardUrl, "https://x").pathname.match(/^\/images\/coupons\/([^/]+)$/);
  if (!store || !m) return false;
  return !decodeURIComponent(m[1]).startsWith(`${store}-discount-code`);
}

export function cardProblems(status, headers) {
  const problems = [];
  if (status !== 200) problems.push(`status ${status}`);
  const type = (headers.get("content-type") || "").toLowerCase();
  if (!type.startsWith("image/")) problems.push(`content-type "${type || "none"}"`);
  const robots = (headers.get("x-robots-tag") || "").toLowerCase();
  if (/(^|[\s,])(none|noindex|noimageindex)([\s,]|$)/.test(robots)) problems.push(`x-robots-tag "${robots}"`);
  return problems;
}

const hashes = new Map();
async function checkCard(url, cache) {
  if (cache.has(url)) return cache.get(url);
  let result;
  try {
    const res = await fetch(url, { headers: { "User-Agent": "couponsnoor-image-check/1.0" }, signal: AbortSignal.timeout(20000) });
    result = cardProblems(res.status, res.headers);
    if (!result.length) hashes.set(url, createHash("sha1").update(Buffer.from(await res.arrayBuffer())).digest("hex"));
    else await res.body?.cancel();
  } catch (e) {
    result = [`fetch failed: ${e.message}`];
  }
  cache.set(url, result);
  return result;
}

async function getText(url) {
  const res = await fetch(url, { headers: { "User-Agent": "couponsnoor-image-check/1.0" }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

async function main() {
  const xml = await getText(`${SITE}/sitemap.xml`);
  const urls = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  const pages = urls
    .filter((u) => /\/store\/[^/]+(\/coupon\/[^/]+)?\/?$/.test(new URL(u).pathname))
    .slice(0, MAX_PAGES);
  console.log(`checking ${pages.length} store/coupon pages on ${SITE}`);

  const leaks = [];
  const noCard = [];
  const broken = [];
  const foreign = [];
  const cardPage = new Map();
  const cardCache = new Map();
  const others = new Map();
  let failed = 0;
  let i = 0;
  async function worker() {
    while (i < pages.length) {
      const url = pages[i++];
      try {
        const r = analyzeHtml(await getText(url));
        r.leaks.forEach((l) => leaks.push({ page: url, ...l }));
        r.others.forEach((o) => others.set(o.url, (others.get(o.url) || 0) + 1));
        if (r.noCard) noCard.push(url);
        if (r.card) {
          if (foreignCard(url, r.card)) foreign.push({ page: url, card: r.card });
          if (!cardPage.has(r.card)) cardPage.set(r.card, url);
          const problems = await checkCard(r.card, cardCache);
          if (problems.length) broken.push({ page: url, card: r.card, problems });
        }
      } catch (e) {
        failed++;
        console.log(`  skip: ${e.message}`);
      }
    }
  }
  await Promise.all(Array.from({ length: 5 }, worker));

  console.log(`\nLEAK (${leaks.length}):`);
  leaks.forEach((l) => console.log(`  ${l.page}  [${l.where}]  ${l.url}`));
  console.log(`\nNOCARD (${noCard.length}) pages without a coupon card image:`);
  noCard.forEach((u) => console.log(`  ${u}`));
  console.log(`\nBROKEN (${broken.length}) coupon card images that Google cannot fetch/index:`);
  broken.forEach((b) => console.log(`  ${b.page}  ${b.card}  -> ${b.problems.join("; ")}`));
  const byHash = new Map();
  for (const [card, page] of cardPage) {
    const h = hashes.get(card);
    if (h) byHash.set(h, [...(byHash.get(h) || []), { card, page }]);
  }
  for (const l of byHash.values()) if (l.length > 1) l.forEach((x) => foreign.push({ page: x.page, card: x.card, dup: true }));
  console.log(`\nFOREIGN (${foreign.length}) cards that belong to another store or are duplicated across stores:`);
  foreign.forEach((f) => console.log(`  ${f.page}  ${f.card}${f.dup ? "  [identical bytes on several stores]" : ""}`));
  console.log(`\nOTHER images seen (review once, ${others.size} distinct):`);
  [...others.entries()].slice(0, 30).forEach(([u, n]) => console.log(`  x${n}  ${u}`));
  if (failed) console.log(`\n${failed} pages could not be fetched`);
  process.exit(leaks.length || broken.length || foreign.length ? 1 : 0);
}

import { fileURLToPath } from "node:url";
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
