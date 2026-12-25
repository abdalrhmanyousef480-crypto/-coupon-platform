import { db } from "@/lib/db";
import { SITE_URL, SITE_NAME, storeBrandName } from "@/lib/seo";
import { storeHubPath } from "@/lib/store-hub";

// Atom feed of the latest changes only (updated store pages + new articles).
// Google recommends a feed next to the XML sitemap: the sitemap lists the whole
// site, the feed points at what changed. Submitted in Search Console as a sitemap.
export const revalidate = 3600;

const STORES = 40;
const ARTICLES = 20;

const xml = (value: string) => value
  // eslint-disable-next-line no-control-regex
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const [stores, articles] = await Promise.all([
    db.store.findMany({
      where: { isPublished: true, noindex: false, canonicalUrl: null, coupons: { some: { isPublished: true } } },
      orderBy: { updatedAt: "desc" }, take: STORES,
      select: { name: true, slug: true, descriptionAr: true, updatedAt: true, hubCouponSlug: true },
    }),
    db.article.findMany({
      where: { status: "PUBLISHED", noindex: false, canonicalUrl: null },
      orderBy: { publishedAt: "desc" }, take: ARTICLES,
      select: { titleAr: true, slug: true, excerptAr: true, updatedAt: true },
    }),
  ]);
  const entries = [
    ...stores.map((s) => ({ url: `${SITE_URL}${storeHubPath(s)}`, title: `كود خصم ${storeBrandName(s.name)}`, summary: s.descriptionAr, updated: s.updatedAt })),
    ...articles.map((a) => ({ url: `${SITE_URL}/blog/${a.slug}`, title: a.titleAr, summary: a.excerptAr, updated: a.updatedAt })),
  ].sort((a, b) => b.updated.getTime() - a.updated.getTime());

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="ar">
<id>${SITE_URL}/</id>
<title>${xml(SITE_NAME.ar)}</title>
<link href="${SITE_URL}/"/>
<link rel="self" type="application/atom+xml" href="${SITE_URL}/feed.xml"/>
<updated>${(entries[0]?.updated ?? new Date(0)).toISOString()}</updated>
<author><name>${xml(SITE_NAME.ar)}</name></author>
${entries.map((e) => `<entry>
<id>${xml(e.url)}</id>
<title>${xml(e.title)}</title>
<link href="${xml(e.url)}"/>
<updated>${e.updated.toISOString()}</updated>
<summary>${xml(e.summary.replace(/\s+/g, " ").trim().slice(0, 300))}</summary>
</entry>`).join("\n")}
</feed>
`;
  return new Response(body, { headers: { "Content-Type": "application/atom+xml; charset=utf-8" } });
}
