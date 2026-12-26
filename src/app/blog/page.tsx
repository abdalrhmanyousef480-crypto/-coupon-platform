import { db } from "@/lib/db";
import { getTranslator } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { PageBand } from "@/components/public/PageBand";
import { HomeArticle } from "@/components/home/HomeArticle";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "المدونة — كوبون نور",
  description: "اقرأ مقالات كوبون نور عن التسوق والتوفير واستخدام أكواد الخصم، مع إرشادات حول المتاجر والشحن والإرجاع والعروض الموسمية قبل إتمام الشراء.",
  path: "/blog",
  locale: "ar",
});

export default async function BlogPage() {
  const locale = "ar" as const;
  const t = getTranslator(locale);
  const articles = await db.article.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    include: { category: true },
  });

  return (
    <>
      <SiteHeader locale={locale} />
      <main>
        <PageBand title={t("nav.blog")}>{locale === "ar" ? "نصائح ومقالات لمساعدتك على التوفير أكثر" : "Tips and articles to help you save"}</PageBand>
        <div className="mx-auto max-w-container px-5 py-10 md:py-14">
          {articles.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border bg-surface-alt/60 py-16 text-center text-ink-muted">{locale === "ar" ? "لا توجد مقالات بعد" : "No articles yet"}</p>
          ) : (
            <>
              {/* أحدث مقال بغلاف كبير وجنبه مقالين، وبعدهم الباقي صفوف — مثل قسم المدونة بالرئيسية. */}
              <div className="grid gap-9 md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-x-12 md:gap-y-8">
                {articles.slice(0, 3).map((article, i) => (
                  <HomeArticle key={article.id} article={article} lead={i === 0} as="h2" priority={i === 0} categoryName={article.category?.nameAr} />
                ))}
              </div>
              {articles.length > 3 && (
                <div className="mt-9 grid gap-9 md:mt-12 md:grid-cols-2 md:gap-x-12 md:gap-y-10 md:border-t md:border-border md:pt-12">
                  {articles.slice(3).map((article) => (
                    <HomeArticle key={article.id} article={article} lead={false} as="h2" categoryName={article.category?.nameAr} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
