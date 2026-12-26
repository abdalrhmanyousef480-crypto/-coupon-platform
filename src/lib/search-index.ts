import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { couponsWhere } from "@/lib/coupons-query";
import { normalizeArabic } from "@/lib/normalize-arabic";

/**
 * Published stores and coupons, small enough to match in memory. Postgres `contains`
 * treats أ and ا as different letters, so a visitor typing without hamza found nothing.
 */
export const getSearchIndex = unstable_cache(
  async () => {
    const [stores, coupons] = await Promise.all([
      db.store.findMany({
        where: { isPublished: true },
        select: { id: true, name: true, slug: true, hubCouponSlug: true },
      }),
      db.coupon.findMany({
        where: couponsWhere(),
        select: {
          id: true, slug: true, code: true, title: true, titleAr: true, description: true, descriptionAr: true,
          store: { select: { name: true, slug: true, hubCouponSlug: true } },
        },
      }),
    ]);
    return { stores, coupons };
  },
  ["public-search-index-v1"],
  { revalidate: 120, tags: ["public-coupons-list"] }
);

/** Ids of the published coupons whose title, description, code or store name contains the query. */
export async function matchingCouponIds(query: string): Promise<string[]> {
  const term = normalizeArabic(query);
  if (!term) return [];
  const { coupons } = await getSearchIndex();
  return coupons
    .filter((c) => [c.titleAr, c.title, c.descriptionAr, c.description, c.code, c.store.name].some((v) => v && normalizeArabic(v).includes(term)))
    .map((c) => c.id);
}
