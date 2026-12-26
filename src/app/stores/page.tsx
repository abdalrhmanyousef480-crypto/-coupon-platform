import Link from "next/link";
import { db } from "@/lib/db";
import { storeHubPath } from "@/lib/store-hub";
import { getTranslator } from "@/lib/i18n";
import { buildMetadata, collectionPageJsonLd, SITE_URL } from "@/lib/seo";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { PageBand } from "@/components/public/PageBand";
import { TicketList } from "@/components/public/TicketList";
import { StoreLogoCss } from "@/components/ui/StoreLogoCss";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "جميع المتاجر — كوبون نور",
  description: "تصفح جميع المتاجر المتوفرة على كوبون نور واحصل على أكواد الخصم الخاصة بها.",
  path: "/stores",
  locale: "ar",
});

export default async function StoresPage() {
  const locale = "ar" as const;
  const t = getTranslator(locale);
  const stores = await db.store.findMany({
    where: { isPublished: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, logoUrl: true, hubCouponSlug: true, _count: { select: { coupons: { where: { isPublished: true } } } } },
  });

  // ItemList من نفس روابط المتاجر المعروضة تحت فعليًا (كل المتاجر
  // المنشورة — الصفحة غير مقسّمة صفحات، فما فيه فرق بين "المجلوب"
  // و"المعروض").
  const collection = collectionPageJsonLd({
    name: "جميع المتاجر — كوبون نور",
    description: "تصفح جميع المتاجر المتوفرة على كوبون نور واحصل على أكواد الخصم الخاصة بها.",
    url: `${SITE_URL}/stores`,
    itemUrls: stores.map((s) => `${SITE_URL}${storeHubPath(s)}`),
  });

  return (
    <>
      {collection && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collection) }} />
      )}
      <SiteHeader locale={locale} />
      <main>
        <PageBand title={t("nav.stores")}>{locale === "ar" ? "تصفح جميع المتاجر المتوفرة" : "Browse all available stores"}</PageBand>
        <div className="mx-auto max-w-container px-5 py-9 md:py-12">
          {/* كل المتاجر بالـ HTML من البداية؛ البحث و«عرض الباقي» يخفون فقط. */}
          <TicketList
            initial={40}
            searchLabel="ابحث عن متجر"
            gridClassName="grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:gap-x-8 md:gap-y-9 lg:grid-cols-4"
            items={stores.map((store) => ({
              key: store.id,
              search: store.name,
              node: (
                <Link href={storeHubPath(store)} prefetch={false} className="group flex items-center gap-3 md:gap-4">
                  <StoreLogoCss name={store.name} logoUrl={store.logoUrl} size={64} className="h-14 w-14 shrink-0 rounded-full ring-1 ring-border md:h-[72px] md:w-[72px]" />
                  <span className="min-w-0">
                    <span className="line-clamp-2 text-[15px] font-bold leading-snug text-primary transition-colors group-hover:text-accent md:text-[17px]">{store.name}</span>
                    <span className="mt-0.5 block text-[13px] text-ink-muted">{store._count.coupons > 0 ? `${store._count.coupons} ${t("store.couponsCount")}` : "صفحة المتجر"}</span>
                  </span>
                </Link>
              ),
            }))}
          />
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
