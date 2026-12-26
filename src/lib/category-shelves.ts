import { db } from "@/lib/db";

export interface ShelfStore { id: string; name: string; slug: string; logoUrl: string; hubCouponSlug: string | null }

const PER_SHELF = 3;
// Marketplaces such as Trendyol sit in ten categories; they say little about any one shelf.
const GENERAL_STORE_CATEGORIES = 5;

/** Up to three real stores for each homepage category shelf, without repeating a store.
 *  Specialised stores come first, then featured ones, then the most used coupons. */
export async function storesForCategoryShelves(categoryIds: string[]): Promise<Record<string, ShelfStore[]>> {
  if (categoryIds.length === 0) return {};
  const rows = await db.store.findMany({
    where: {
      isPublished: true, noindex: false,
      // Google favicons are too small and blurry to stand on a shelf.
      logoUrl: { not: "" }, NOT: { logoUrl: { contains: "google.com/s2/favicons" } },
      coupons: { some: { isPublished: true } },
      categories: { some: { categoryId: { in: categoryIds } } },
    },
    select: {
      id: true, name: true, slug: true, logoUrl: true, hubCouponSlug: true, isFeatured: true,
      categories: { select: { categoryId: true } },
      coupons: { where: { isPublished: true }, select: { clickCount: true } },
    },
  });

  const ranked = rows
    .map((s) => ({
      ...s,
      general: s.categories.length >= GENERAL_STORE_CATEGORIES,
      clicks: s.coupons.reduce((sum, c) => sum + c.clickCount, 0),
    }))
    .sort((a, b) =>
      Number(a.general) - Number(b.general) || Number(b.isFeatured) - Number(a.isFeatured) ||
      b.clicks - a.clicks || a.slug.localeCompare(b.slug));

  const candidates = categoryIds.map((id) => ({ id, stores: ranked.filter((s) => s.categories.some((c) => c.categoryId === id)) }));
  const used = new Set<string>();
  const shelves: Record<string, ShelfStore[]> = {};
  // Small categories choose first, otherwise a big one could take their only store.
  for (const { id, stores } of candidates.sort((a, b) => a.stores.length - b.stores.length)) {
    const picked = stores.filter((s) => !used.has(s.id)).slice(0, PER_SHELF);
    picked.forEach((s) => used.add(s.id));
    shelves[id] = picked.map(({ id: storeId, name, slug, logoUrl, hubCouponSlug }) => ({ id: storeId, name, slug, logoUrl, hubCouponSlug }));
  }
  return shelves;
}
