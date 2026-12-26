import Link from "next/link";
import { db } from "@/lib/db";
import { getTranslator } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { PageBand } from "@/components/public/PageBand";
import { CategoryShelf } from "@/components/home/CategoryShelf";
import { storesForCategoryShelves } from "@/lib/category-shelves";
import { countCouponsByCategory } from "@/lib/category-coupons";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "تصنيفات أكواد الخصم والكوبونات حسب المتجر | كوبون نور",
  description: "استعرض تصنيفات كوبون نور للوصول إلى أكواد الخصم والعروض بحسب نوع المتجر، مثل الأزياء والجمال والإلكترونيات، وقارن بين الكوبونات المتاحة قبل التسوق.",
  path: "/categories",
  locale: "ar",
});

export default async function CategoriesPage() {
  const locale = "ar" as const;
  const t = getTranslator(locale);
  const categories = await db.category.findMany({
    where: { isPublished: true },
    orderBy: { name: "asc" },
  });
  const categoryIds = categories.map((c) => c.id);
  const [categoryCounts, shelves] = await Promise.all([countCouponsByCategory(categoryIds), storesForCategoryShelves(categoryIds)]);

  return (
    <>
      <SiteHeader locale={locale} />
      <main>
        <PageBand title={t("nav.categories")}>{locale === "ar" ? "تصفح جميع التصنيفات" : "Browse all categories"}</PageBand>
        <div className="mx-auto max-w-container px-5 py-10 md:py-14">
        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4 lg:gap-x-9 lg:gap-y-14">
          {categories.map((cat) => (
            <CategoryShelf key={cat.id} category={cat} count={categoryCounts[cat.id] ?? 0} stores={shelves[cat.id] ?? []} />
          ))}
        </ul>
        <section className="mt-12 max-w-3xl" aria-labelledby="categories-help-title">
          <h2 id="categories-help-title" className="mb-3 text-[22px] font-extrabold md:text-[26px]">كيف تجد الكوبون المناسب لتسوقك؟</h2>
          <p className="text-[15px] leading-relaxed text-ink-muted mb-3">ابدأ باختيار القسم المرتبط بمشترياتك، مثل الأزياء أو الإلكترونيات أو الخدمات الرقمية، لتصل إلى المتاجر والعروض المرتبطة به. تتيح لك صفحة كل تصنيف مقارنة الكوبونات والمتاجر المتوفرة في ذلك القسم.</p>
          <p className="text-[15px] leading-relaxed text-ink-muted">إذا كنت تعرف اسم المتجر بالفعل، يمكنك البحث عنه من <Link href="/stores" className="font-semibold text-accent hover:underline">دليل المتاجر</Link>، أو استعراض <Link href="/coupons" className="font-semibold text-accent hover:underline">جميع الكوبونات</Link>. قبل الشراء، راجع شروط الكود وتحقق من ظهور الخصم في سلة المتجر.</p>
        </section>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
