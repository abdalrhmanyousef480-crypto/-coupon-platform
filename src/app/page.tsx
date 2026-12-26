import Link from "next/link";
import { db } from "@/lib/db";
import { getTranslator } from "@/lib/i18n";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { CouponTicket } from "@/components/home/CouponTicket";
import { HomeArticle } from "@/components/home/HomeArticle";
import { StoreTag } from "@/components/home/StoreTag";
import { TagRail } from "@/components/home/TagRail";
import { HeroSearch } from "@/components/public/HeroSearch";
import { countCouponsByCategory } from "@/lib/category-coupons";
import { storeHubPath } from "@/lib/store-hub";
import { storeBrandName } from "@/lib/seo";
import { StoreLogoCss } from "@/components/ui/StoreLogoCss";
import { cn } from "@/lib/utils";
import { ShieldCheck } from "lucide-react";

/** "رايت بايت | RightBite" → "رايت بايت": keeps the small cards tidy. */
const shortStoreName = (name: string) => storeBrandName(name.split(/[|｜(]/)[0].trim() || name);

export const revalidate = 3600;

export default async function HomePage() {
  const locale = "ar" as const;
  const t = getTranslator(locale);

  const [popularStores, bestCoupons, categories, latestDeals, latestArticles, verifiedCouponCount, updatedStores] = await Promise.all([
    db.store.findMany({ where: { isPublished: true, isFeatured: true }, take: 6, include: { _count: { select: { coupons: true } } } }),
    // store.isPublished/noindex هون كمان — toggleStorePublish ما بيلمس
    // Coupon.isPublished بتاع كوبونات المتجر، فبدون هالشرط يضل كوبون متجر
    // اتلغى نشره ممكن يظهر بالرئيسية (نفس فجوة couponsInCategoryWhere
    // المصلّحة بـ commit d43acab).
    db.coupon.findMany({
      where: { isPublished: true, isTopCoupon: true, store: { isPublished: true, noindex: false } },
      take: 6, orderBy: [{ topCouponOrder: "asc" }, { createdAt: "desc" }],
      include: { store: true },
    }),
    db.category.findMany({ where: { isPublished: true }, take: 8 }),
    db.coupon.findMany({
      where: { isPublished: true, store: { isPublished: true, noindex: false } },
      take: 4, orderBy: { createdAt: "desc" },
      include: { store: true },
    }),
    db.article.findMany({ where: { status: "PUBLISHED", hideFromHome: false }, take: 3, orderBy: { publishedAt: "desc" } }),
    // Count only coupons with a recorded per-coupon manual verification.
    // Legacy isVerified flags alone do not prove a real test took place.
    db.coupon.count({ where: { isPublished: true, isVerified: true, manuallyVerifiedAt: { not: null }, store: { isPublished: true, noindex: false } } }),
    // Small cards linking to the most recently updated store pages: the homepage is what
    // Google crawls most, so new/updated pages are found without manual requests.
    db.store.findMany({
      where: { isPublished: true, noindex: false, coupons: { some: { isPublished: true } } },
      take: 12, orderBy: { updatedAt: "desc" },
      select: { id: true, name: true, slug: true, logoUrl: true, hubCouponSlug: true },
    }),
  ]);

  const categoryCounts = await countCouponsByCategory(categories.map((c) => c.id));

  // «وفر أكثر | مع أفضل أكواد الخصم»: same words, split before «مع».
  const [heroLead, ...heroTail] = t("hero.title").split(" مع ");
  const heroRest = heroTail.length ? `مع ${heroTail.join(" مع ")}` : "";

  return (
    <>
      <SiteHeader locale={locale} />
      <main>
        {/* Hero + popular stores are one scene: the stores hang from a rope like swing tags. */}
        <section className="overflow-hidden">
          {/* The paper is a separate layer: its cut corners and holes would otherwise clip the search suggestions. */}
          <div className="relative z-10 mx-auto max-w-[920px] px-5 pb-11 md:pb-16">
            {/* The sign hangs by one thread from a pin; the thread meets the paper's holes at 36.5% and 63.5%. */}
            <div aria-hidden="true" className="absolute inset-x-5 top-3 z-10">
              <svg viewBox="0 0 100 64" preserveAspectRatio="none" fill="none" height={64} className="block w-full stroke-primary stroke-[2.5] dark:stroke-border-strong">
                <path d="M36.5 64L50 7L63.5 64" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </svg>
              <span className="absolute start-1/2 top-0 -ms-[7px] h-3.5 w-3.5 rounded-full bg-accent" />
            </div>
            <div aria-hidden="true" className="tag-shadow absolute inset-x-5 bottom-11 top-14 md:bottom-16">
              <div className="hero-paper h-full bg-accent" />
            </div>
            <div className="relative px-5 pb-8 pt-[100px] text-center text-white sm:px-8 md:px-16 md:pb-14 md:pt-[116px]">
              <p className="text-base font-bold md:text-lg">{t("site.name")}</p>
              {/* One heading, broken where the sentence breathes: a big first line over a full-width second one. */}
              <h1 className="mt-3 text-[min(7.4vw,46px)] font-extrabold leading-[1.25] tracking-normal text-white md:text-[64px] md:leading-[1.2]">
                <span className="block text-[1.85em] leading-[1.2] md:text-[1.6em]">{heroLead}</span>{" "}
                <span className="block whitespace-nowrap">{heroRest}</span>
              </h1>
              <p className="mx-auto mb-6 mt-3 max-w-lg text-balance text-base leading-relaxed md:mb-8 md:mt-5 md:max-w-2xl md:text-xl md:leading-relaxed">{t("hero.subtitle")}</p>
              <div className="text-start"><HeroSearch /></div>
              {verifiedCouponCount > 0 && (
                <p className="mt-5 flex items-center gap-2 justify-center text-[15px] font-medium">
                  <ShieldCheck className="h-5 w-5 shrink-0" />
                  <span><strong className="font-extrabold">{verifiedCouponCount}</strong> {t("trust.verifiedCoupons")}</span>
                </p>
              )}
            </div>
          </div>

          <div className="mx-auto flex max-w-container items-baseline justify-between gap-4 px-5 pb-4">
            <h2 className="text-[26px] font-extrabold md:text-4xl">{t("section.popularStores")}</h2>
            <Link href="/stores" className="shrink-0 font-bold text-accent underline underline-offset-[6px]">{t("viewAll")}</Link>
          </div>
          <TagRail count={popularStores.length}>
            {popularStores.map((store, i) => (
              <StoreTag key={store.id} store={store} couponCount={store._count.coupons} countLabel={t("store.couponsCount")} index={i} total={popularStores.length} />
            ))}
          </TagRail>
        </section>

        <Section title={t("section.bestCoupons")} href="/coupons" linkLabel="كل الكوبونات" className="pt-2 md:pt-6">
          <div className="grid gap-3 lg:grid-cols-2 lg:gap-6">
            {bestCoupons.map((coupon) => <CouponTicket key={coupon.id} coupon={coupon} store={coupon.store} />)}
          </div>
        </Section>

        <Section title={t("section.categories")} href="/categories" linkLabel={t("viewAll")}>
          <ul className="grid grid-cols-2 gap-x-6 md:gap-x-14">
            {categories.map((cat) => (
              <li key={cat.id} className="border-t-2 border-primary">
                <Link href={`/category/${cat.slug}`} prefetch={false} className="flex h-full flex-col justify-between gap-1 py-4 text-primary transition-colors hover:text-accent md:flex-row md:items-baseline md:py-6">
                  <span className="text-2xl font-extrabold leading-tight md:text-[44px]">{cat.nameAr}</span>
                  <span className="text-[14px] text-ink-muted md:text-lg">{categoryCounts[cat.id] ?? 0} كوبون</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={t("section.latestDeals")} href="/coupons" linkLabel="كل الكوبونات">
          <div className="grid gap-3 lg:grid-cols-2 lg:gap-6">
            {latestDeals.map((coupon) => <CouponTicket key={coupon.id} coupon={coupon} store={coupon.store} />)}
          </div>
        </Section>

        {updatedStores.length > 0 && (
          <Section title="متاجر محدّثة مؤخرًا" href="/stores" linkLabel={t("viewAll")}>
            <ul className="grid grid-cols-2 gap-x-5 gap-y-6 md:grid-cols-3 md:gap-x-8 md:gap-y-9 lg:grid-cols-4">
              {updatedStores.map((store) => (
                <li key={store.id}>
                  <Link href={storeHubPath(store)} prefetch={false} className="group flex items-center gap-3 md:gap-4">
                    <StoreLogoCss name={store.name} logoUrl={store.logoUrl} size={64} className="h-14 w-14 shrink-0 rounded-full ring-1 ring-border md:h-[72px] md:w-[72px]" />
                    <span className="min-w-0">
                      <span className="block text-[13px] text-ink-muted">كود خصم </span>
                      <span className="line-clamp-2 text-[15px] font-bold leading-snug text-primary transition-colors group-hover:text-accent md:text-[17px]">{shortStoreName(store.name)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {latestArticles.length > 0 && (
          <Section title={t("section.blog")} href="/blog" linkLabel={t("viewAll")} className="pt-0 md:pt-0">
            <div className="grid gap-9 md:grid-cols-[1.45fr_1fr] md:grid-rows-2 md:gap-x-12 md:gap-y-8">
              {latestArticles.map((article, i) => <HomeArticle key={article.id} article={article} lead={i === 0} />)}
            </div>
          </Section>
        )}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}

function Section({
  title, href, linkLabel, className, children,
}: { title: string; href: string; linkLabel: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("py-16 md:py-28", className)}>
      <div className="mx-auto max-w-container px-5">
        <div className="mb-7 flex items-baseline justify-between gap-4 md:mb-12">
          <h2 className="text-[32px] font-extrabold leading-tight md:text-[56px]">{title}</h2>
          <Link href={href} className="shrink-0 font-bold text-accent underline underline-offset-[6px] md:text-lg">{linkLabel}</Link>
        </div>
        {children}
      </div>
    </section>
  );
}
