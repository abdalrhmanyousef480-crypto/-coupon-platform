import { cache } from "react";
import { db } from "@/lib/db";
import { publicStoreCategoriesInclude, categoriesOf, storesInCategoriesWhere } from "@/lib/store-categories";
import { buildStoreFaqItems, isExpired } from "@/lib/seo";
import { storeTipsBySlug } from "@/lib/store-tips";
import { parseStoreInfo, faqWithLiveCode } from "@/lib/store-info";
import { getGuideForStore } from "@/lib/guides/registry";
import { effectiveHubCouponSlug, storeHubPath } from "@/lib/store-hub";

// Hand-picked topical navigation between complementary stores (text links only).
const EDITORIAL_STORE_LINKS: Record<string, { slug: string; name: string }[]> = {
  namshi: [
    { slug: "opera-fashion", name: "أوبرا فاشن — فساتين المناسبات" },
    { slug: "fashionsecert", name: "فاشن سيكرت — جلابيات وقفاطين" },
    { slug: "hawraaabaya", name: "عبايات حوراء — عبايات نسائية" },
  ],
  shein: [
    { slug: "fashionsecert", name: "فاشن سيكرت — جلابيات وقفاطين" },
    { slug: "opera-fashion", name: "أوبرا فاشن — أزياء المناسبات" },
  ],
  "mtrw-brazyl-or-metro-brazil": [
    { slug: "hawraaabaya", name: "عبايات حوراء" },
    { slug: "fashionsecert", name: "فاشن سيكرت" },
  ],
  "nice-one": [
    { slug: "faisalaldayel", name: "عطور فيصل الدايل" },
    { slug: "mbarkpe", name: "المبارك للعطور" },
    { slug: "ajwaak-llatwr", name: "أجواءك للعطور" },
  ],
  iherb: [{ slug: "may-brwtyn-or-myprotein", name: "ماي بروتين — تغذية رياضية" }],
  sporter: [{ slug: "may-brwtyn-or-myprotein", name: "ماي بروتين — تغذية رياضية" }],
  temu: [
    { slug: "elevent", name: "الفنت — إكسسوارات الهواتف" },
    { slug: "mobcogroup", name: "موبكو — لوازم السيارات" },
    { slug: "givtaat", name: "قيفتات — أفكار للهدايا" },
  ],
  noon: [
    { slug: "pets-houses", name: "بتس هاوسس — مستلزمات الحيوانات" },
    { slug: "givtaat", name: "قيفتات — الهدايا" },
  ],
  alsaifgallery: [
    { slug: "blendshome", name: "بلندز هوم — مستلزمات الضيافة" },
    { slug: "givtaat", name: "قيفتات — الهدايا" },
  ],
};

// Shared between generateMetadata and the page within one request.
export const getHubStore = cache(async (storeSlug: string) =>
  db.store.findUnique({ where: { slug: storeSlug, isPublished: true }, include: publicStoreCategoriesInclude })
);

export const getHubCoupons = cache(async (storeId: string) =>
  db.coupon.findMany({
    where: { storeId, isPublished: true },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  })
);

/** The published store, its published coupons and where its single page lives. */
export const loadHub = cache(async (storeSlug: string) => {
  const store = await getHubStore(storeSlug);
  if (!store) return null;
  const coupons = await getHubCoupons(store.id);
  const hubCouponSlug = effectiveHubCouponSlug(store, coupons.map((c) => c.slug));
  return {
    store,
    categories: categoriesOf(store),
    coupons,
    hubCouponSlug,
    hubPath: storeHubPath({ slug: store.slug, hubCouponSlug }),
  };
});

export type LoadedHub = NonNullable<Awaited<ReturnType<typeof loadHub>>>;


const RELATED_STORES_LIMIT = 8;

function pairHash(a: string, b: string): number {
  let h = 0;
  const str = a < b ? a + b : b + a; // symmetric: same order from either store
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

/** Related stores: only stores with a live code, most shared categories first, then
 *  featured, then a stable per-pair shuffle so no store hogs (or misses) the links. */
function rankRelatedStores<T extends { id: string; isFeatured: boolean; _count: { coupons: number }; categories: { categoryId: string }[] }>(
  storeId: string, categoryIds: Set<string>, rows: T[],
): T[] {
  return rows
    .filter((r) => r._count.coupons > 0)
    .map((r) => ({ r, shared: r.categories.filter((c) => categoryIds.has(c.categoryId)).length, h: pairHash(storeId, r.id) }))
    .sort((a, b) => b.shared - a.shared || Number(b.r.isFeatured) - Number(a.r.isFeatured) || a.h - b.h)
    .slice(0, RELATED_STORES_LIMIT)
    .map((x) => x.r);
}

/** Everything else the page shows around the codes. */
export async function loadHubExtras(hub: LoadedHub) {
  const { store, categories, coupons } = hub;
  const guideCandidate = getGuideForStore(store.slug);
  const editorial = EDITORIAL_STORE_LINKS[store.slug] ?? [];
  const [relatedStores, guideArticle, editorialStores] = await Promise.all([
    // Every store in a shared category is a candidate (light query), ranked below;
    // full rows are loaded only for the chosen few. The old `take: 60` without an
    // order left some stores of big categories with almost no links to them.
    db.store.findMany({
      where: { ...storesInCategoriesWhere(categories.map((c) => c.id)), isPublished: true, noindex: false, id: { not: store.id } },
      select: {
        id: true, isFeatured: true,
        _count: { select: { coupons: { where: { isPublished: true } } } },
        categories: { select: { categoryId: true } },
      },
    }).then(async (rows) => {
      const ids = rankRelatedStores(store.id, new Set(categories.map((c) => c.id)), rows).map((r) => r.id);
      const full = await db.store.findMany({
        where: { id: { in: ids } },
        include: { _count: { select: { coupons: { where: { isPublished: true } } } }, categories: { select: { categoryId: true } } },
      });
      return full.sort((x, y) => ids.indexOf(x.id) - ids.indexOf(y.id));
    }),
    guideCandidate
      ? db.article.findUnique({ where: { slug: guideCandidate.articleSlug, status: "PUBLISHED", noindex: false }, select: { slug: true } })
      : Promise.resolve(null),
    editorial.length > 0
      ? db.store.findMany({ where: { slug: { in: editorial.map((e) => e.slug) }, isPublished: true }, select: { slug: true, hubCouponSlug: true } })
      : Promise.resolve([]),
  ]);
  const hubBySlug = new Map(editorialStores.map((s) => [s.slug, s.hubCouponSlug]));
  // Same main code the page shows (pickPrimary in StoreHubView).
  const liveCodes = coupons.filter((c) => c.type === "CODE" && c.code?.trim() && !isExpired(c.expiresAt));
  const liveCode = (liveCodes.find((c) => c.slug === hub.hubCouponSlug) ?? liveCodes[0])?.code?.trim() || null;
  const storedInfo = parseStoreInfo(store.storeInfo);
  const storeInfo = storedInfo ? { ...storedInfo, faq: faqWithLiveCode(storedInfo.faq, liveCode) } : null;
  const storeFaq = storeInfo?.faq ?? [];
  const asked = new Set(storeFaq.map((f) => f.question.trim()));
  return {
    relatedStores,
    guideSlug: guideArticle ? guideCandidate?.articleSlug ?? null : null,
    tips: storeTipsBySlug[store.slug] ?? null,
    storeInfo,
    // One FAQ section and one FAQPage per page: the store's own questions
    // (from its official site) first, then the generated coupon questions.
    faqItems: [...storeFaq, ...buildStoreFaqItems(store, coupons).filter((f) => !asked.has(f.question))],
    editorialLinks: editorial.filter((e) => hubBySlug.has(e.slug)).map((e) => ({ ...e, hubCouponSlug: hubBySlug.get(e.slug) ?? null })),
  };
}
