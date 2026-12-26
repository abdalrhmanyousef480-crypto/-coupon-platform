import Link from "next/link";
import { storeHubPath } from "@/lib/store-hub";
import { db } from "@/lib/db";
import { getTranslator } from "@/lib/i18n";
import { categoryMetadata, breadcrumbJsonLd, collectionPageJsonLd, faqJsonLd, buildCategoryFaqItems, SITE_URL, activePublishedCouponsWhere } from "@/lib/seo";
import { redirectOrNotFound } from "@/lib/redirects";
import { couponsInCategoryWhere, countCouponsByCategory } from "@/lib/category-coupons";
import { storesInCategoriesWhere } from "@/lib/store-categories";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { CouponTicket } from "@/components/home/CouponTicket";
import { RibbonTitle } from "@/components/home/RibbonTitle";
import { StoreTicket } from "@/components/home/StoreTicket";
import { TicketList } from "@/components/public/TicketList";
import { ArticleCard } from "@/components/public/ContentCards";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import type { Metadata } from "next";

export const revalidate = 3600;

// Practical buying guidance limited to three thin, active categories from Semrush.
// No unverified product or store claims and no changes to indexing or coupon data.
const CATEGORY_PURCHASE_TIPS: Record<string, { heading: string; paragraphs: string[] }> = {
  courses: {
    heading: "قبل استخدام كوبون خصم الدورات",
    paragraphs: [
      "تحقق من لغة الدورة ومستواها والموضوعات التي تغطيها، ومن مدة الوصول إلى المحتوى وطريقة الحصول على الشهادة إن كانت مهمة لك. هذه التفاصيل تحدد ملاءمة الدورة لاحتياجك أكثر من حجم الخصم وحده.",
      "عند تطبيق كود الخصم، راجع إن كان صالحًا للدورة أو الباقة التي اخترتها، وتأكد من السعر النهائي داخل منصة التعليم قبل تأكيد الدفع.",
    ],
  },
  "digital-services": {
    heading: "نصائح لاختيار عروض الخدمات الرقمية",
    paragraphs: [
      "قارن بين مدة الاشتراك والميزات المتضمنة والقيود على الحساب أو عدد المستخدمين، وراجع شروط التجديد والإلغاء قبل الاشتراك. قد تختلف شروط العرض بين الخطة الشهرية والسنوية.",
      "استخدم رمز الخصم في صفحة الدفع الرسمية للخدمة، وتحقق من تطبيقه على الخطة المطلوبة ومن المبلغ الذي ستدفعه فعليًا.",
    ],
  },
  furniture: {
    heading: "ما الذي تراجعه قبل شراء الأثاث بكوبون؟",
    paragraphs: [
      "قبل اختيار قطعة الأثاث، تأكد من الأبعاد والخامة واللون ومناسبة المقاس لمساحة المنزل، واقرأ تفاصيل التركيب والتوصيل وسياسة الاسترجاع لدى المتجر.",
      "قد لا يشمل العرض جميع المنتجات أو تكاليف الشحن والتركيب؛ لذلك تحقق من إجمالي السلة وشروط رمز الخصم قبل إتمام الطلب.",
    ],
  },
};

export async function generateStaticParams() {
  const categories = await db.category.findMany({ where: { isPublished: true }, select: { slug: true } });
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = await db.category.findUnique({ where: { slug, isPublished: true } });
  if (!category) return redirectOrNotFound(`/category/${slug}`);
  // عدد حقيقي (مو take:12 المحدود بالصفحة نفسها) — تصنيف بصفر كوبون فعّال
  // حاليًا يصير noindex تلقائيًا (راجع categoryMetadata بـ seo.ts)، بدل ما
  // يضل مفهرسًا كصفحة فارغة لحد ما يضاف له كوبون ويُبنى الموقع من جديد.
  const couponCount = await db.coupon.count({ where: couponsInCategoryWhere(category.id, activePublishedCouponsWhere()) });
  return categoryMetadata(category, "ar", couponCount === 0);
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = "ar" as const;
  const t = getTranslator(locale);
  const purchaseTips = CATEGORY_PURCHASE_TIPS[slug];

  const category = await db.category.findUnique({ where: { slug, isPublished: true } });
  if (!category) {
    return redirectOrNotFound(`/category/${slug}`);
  }

  const ticketStoreSelect = { id: true, name: true, slug: true, logoUrl: true, hubCouponSlug: true } as const;
  const ticketCouponSelect = {
    id: true, slug: true, type: true, code: true, discountLabel: true, titleAr: true, isVerified: true, manuallyVerifiedAt: true,
    expiresAt: true, storeUrl: true, affiliateUrl: true,
  } as const;
  const [coupons, stores, articles, couponCount, storeCount] = await Promise.all([
    db.coupon.findMany({
      where: couponsInCategoryWhere(category.id, { isPublished: true }),
      select: { ...ticketCouponSelect, store: { select: ticketStoreSelect } },
      orderBy: [{ isTopCoupon: "desc" }, { clickCount: "desc" }, { createdAt: "desc" }],
    }),
    db.store.findMany({
      where: { ...storesInCategoriesWhere([category.id]), isPublished: true },
      orderBy: { name: "asc" },
      // الكود ممكن يكون مسجّل على تصنيف ثاني للمتجر — نعرضه هون كمان بدل قسيمة بلا كود.
      select: { ...ticketStoreSelect, noindex: true, coupons: { where: { isPublished: true }, orderBy: { createdAt: "desc" }, take: 1, select: ticketCouponSelect } },
    }),
    db.article.findMany({ where: { categoryId: category.id, status: "PUBLISHED" }, take: 3 }),
    // عدد حقيقي كامل (مو محدود بـ take:12) — يُستخدم بالـ FAQ التوليدية تحت
    db.coupon.count({ where: couponsInCategoryWhere(category.id, { isPublished: true }) }),
    db.store.count({ where: { ...storesInCategoriesWhere([category.id]), isPublished: true } }),
  ]);

  // قائمة وحدة: قسيمة لكل متجر (أقوى كود له)، وبعدها باقي متاجر التصنيف —
  // فكل متاجر التصنيف مربوطة من الصفحة (قرار المالك 26 ديسمبر 2026: بدل 3 أقسام بأشكال مختلفة).
  const seenStores = new Set<string>();
  const ticketCoupons = coupons.filter((c) => !seenStores.has(c.store.id) && seenStores.add(c.store.id));
  const otherStores = stores.filter((s) => !seenStores.has(s.id) && !s.noindex);
  const ticketItems = [
    ...ticketCoupons.map(({ store, ...coupon }) => ({
      key: store.id, search: `${store.name} ${coupon.titleAr}`, node: <CouponTicket coupon={coupon} store={store} />,
    })),
    ...otherStores.map(({ coupons: [coupon], noindex: _noindex, ...store }) => ({
      key: store.id, search: store.name, node: coupon ? <CouponTicket coupon={coupon} store={store} /> : <StoreTicket store={store} />,
    })),
  ];

  // تصنيفات ذات صلة: نفس المتاجر المشتركة مع هذا التصنيف (عبر جدول StoreCategory)،
  // مرتّبة بعدد المتاجر المشتركة تنازليًا — علاقة حقيقية من البيانات، مو عشوائية.
  // نستبعد أي تصنيف فارغ (بدون كوبون فعّال) عشان ما نربط لصفحة noindex.
  const allStoreIdsInCategory = await db.storeCategory.findMany({
    where: { categoryId: category.id },
    select: { storeId: true },
  });
  const relatedCandidates = await db.storeCategory.groupBy({
    by: ["categoryId"],
    where: { storeId: { in: allStoreIdsInCategory.map((s) => s.storeId) }, categoryId: { not: category.id } },
    _count: { storeId: true },
    orderBy: { _count: { storeId: "desc" } },
    take: 10,
  });
  const otherCategories = await db.category.findMany({
    where: { isPublished: true, noindex: false, id: { not: category.id } },
    select: { id: true, slug: true, nameAr: true, name: true },
    orderBy: { createdAt: "asc" },
  });
  const otherCategoryCounts = await countCouponsByCategory(otherCategories.map((c) => c.id), { isPublished: true });
  const nonEmptyOtherCategories = otherCategories.filter((c) => otherCategoryCounts[c.id] > 0);
  const sharedStoreOrder = new Map(relatedCandidates.map((r) => [r.categoryId, r._count.storeId]));
  const relatedCategories = [...nonEmptyOtherCategories]
    .sort((a, b) => (sharedStoreOrder.get(b.id) ?? 0) - (sharedStoreOrder.get(a.id) ?? 0))
    .slice(0, 5);

  const breadcrumbs = breadcrumbJsonLd([
    { name: t("nav.categories"), path: "/categories" },
    { name: category.nameAr, path: `/category/${category.slug}` },
  ]);

  // ItemList من نفس روابط الكوبونات/المتاجر المعروضة فعليًا تحت (نفس
  // المصفوفتين، بدون استعلام إضافي ولا ترتيب مختلف).
  const collection = collectionPageJsonLd({
    name: category.nameAr,
    description: category.descriptionAr,
    url: `${SITE_URL}/category/${category.slug}`,
    itemUrls: Array.from(new Set([
      ...ticketCoupons.map((c) => `${SITE_URL}${storeHubPath(c.store)}`),
      ...otherStores.map((s) => `${SITE_URL}${storeHubPath(s)}`),
    ])),
  });

  const faqItems = buildCategoryFaqItems(category, couponCount, storeCount);
  const faq = faqJsonLd(faqItems);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbs, collection, faq].filter(Boolean)) }} />
      <SiteHeader locale={locale} />
      <main className="overflow-x-clip">
        <div className="bg-accent py-9 text-white dark:bg-surface-alt md:py-12">
          <div className="max-w-container mx-auto px-5">
            <nav className="flex items-center gap-1.5 text-[13px] text-white/75 mb-5">
              <Link href="/" className="hover:text-white transition-colors">الرئيسية</Link>
              <span className="text-white/60">‹</span>
              <Link href="/categories" className="hover:text-white transition-colors">{t("nav.categories")}</Link>
              <span className="text-white/60">‹</span>
              <span aria-current="page" className="text-white">{category.nameAr}</span>
            </nav>
            <h1 className="text-[32px] font-extrabold text-white md:text-[44px]">{category.nameAr}</h1>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-white/85 md:text-base">{category.descriptionAr}</p>
            {/* فقرة ثانية بمحتوى حقيقي مشتق من نفس استعلامات الصفحة (couponCount/storeCount/أسماء
                المتاجر) — مو نص مختلق — لتوسيع المحتوى الفريد بصفحات التصنيف الرقيقة أصلًا. */}
            {couponCount > 0 && (
              <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-white/85 md:text-base">
                {locale === "ar"
                  ? `نجمع لك حاليًا ${couponCount} كود خصم وعرض فعّال ${storeCount > 0 ? `من ${storeCount} متجر` : ""} في تصنيف ${category.nameAr}${
                      stores.length > 0 ? `، من ضمنهم ${stores.slice(0, 4).map((s) => s.name).join("، ")}` : ""
                    }.`
                  : `We currently track ${couponCount} active coupons${storeCount > 0 ? ` from ${storeCount} stores` : ""} in ${category.nameAr}${
                      stores.length > 0 ? `, including ${stores.slice(0, 4).map((s) => s.name).join(", ")}` : ""
                    }.`}
              </p>
            )}
          </div>
        </div>
        <div className="max-w-container mx-auto px-5 py-9">
          {ticketItems.length > 0 && (
            <section className="mb-14">
              <div className="mb-6 flex"><RibbonTitle>متاجر في هذا التصنيف</RibbonTitle></div>
              <TicketList items={ticketItems} searchLabel={`ابحث عن متجر في ${category.nameAr}`} />
            </section>
          )}

          {articles.length > 0 && (
            <div className="mb-10">
              <h2 className="mb-4 text-[22px] font-extrabold md:text-[26px]">{t("section.blog")}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {articles.map((a) => <ArticleCard key={a.id} article={a} locale={locale} />)}
              </div>
            </div>
          )}

          <div className="max-w-2xl">
            <h2 className="mb-4 text-[22px] font-extrabold md:text-[26px]">{locale === "ar" ? `أسئلة شائعة حول ${category.nameAr}` : `FAQ about ${category.nameAr}`}</h2>
            <FaqAccordion items={faqItems} />
          </div>

          {purchaseTips && (
            <section className="mt-10 max-w-2xl" aria-labelledby="category-purchase-tips-title">
              <h2 id="category-purchase-tips-title" className="mb-4 text-[22px] font-extrabold md:text-[26px]">{purchaseTips.heading}</h2>
              {purchaseTips.paragraphs.map((paragraph, index) => (
                <p key={index} className="mb-3 text-sm leading-relaxed text-ink-muted">{paragraph}</p>
              ))}
            </section>
          )}

          {relatedCategories.length > 0 && (
            <div className="mt-10">
              <h2 className="mb-4 text-[22px] font-extrabold md:text-[26px]">{locale === "ar" ? "تصنيفات ذات صلة" : "Related Categories"}</h2>
              <div className="flex flex-wrap gap-2.5">
                {relatedCategories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/category/${c.slug}`}
                    className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-primary hover:text-primary transition-colors"
                  >
                    {c.nameAr}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
