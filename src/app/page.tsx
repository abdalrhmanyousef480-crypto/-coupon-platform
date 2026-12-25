import Link from "next/link";
import { db } from "@/lib/db";
import { getTranslator } from "@/lib/i18n";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { CouponCard } from "@/components/public/CouponCard";
import { StoreCard, CategoryCard, ArticleCard } from "@/components/public/ContentCards";
import { HeroSearch } from "@/components/public/HeroSearch";
import { countCouponsByCategory } from "@/lib/category-coupons";
import { storeHubPath } from "@/lib/store-hub";
import { storeBrandName } from "@/lib/seo";
import { StoreLogoCss } from "@/components/ui/StoreLogoCss";
import { Store, Percent, LayoutGrid, Clock, BookOpen, ShieldCheck, RefreshCw } from "lucide-react";
import type { LucideIcon } from "lucide-react";

/** Extra lift applied only to store/coupon cards on the homepage — a
 *  stronger hover than the site-wide .card-hover default, kept local to
 *  this page via each card's optional `className` passthrough. */
const PREMIUM_CARD_HOVER = "hover:shadow-2xl hover:-translate-y-1.5";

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

  return (
    <>
      <SiteHeader locale={locale} />
      <main>
        <section className="relative overflow-hidden py-24 text-center md:py-32">
          {/* Soft navy/coral glow — decorative only, no new content */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-32 start-1/2 h-[440px] w-[440px] -translate-x-1/2 rounded-full bg-primary/[0.06] blur-3xl" />
            <div className="absolute top-4 end-[8%] h-72 w-72 rounded-full bg-accent/[0.10] blur-3xl" />
            <div className="absolute -bottom-20 start-[6%] h-64 w-64 rounded-full bg-primary/[0.05] blur-3xl" />
          </div>

          <div className="max-w-container mx-auto px-5">
            <span className="mb-4 inline-block text-sm font-semibold tracking-wide text-primary underline decoration-accent decoration-1 underline-offset-8 sm:text-base">
              {t("site.name")}
            </span>
            <h1 className="mx-auto mb-5 max-w-3xl text-[42px] font-extrabold leading-[1.35] tracking-normal sm:text-[48px] md:text-[60px] lg:text-[64px]">
              {t("hero.title")}
            </h1>
            <p className="mx-auto mb-10 max-w-lg text-base text-ink-muted md:text-lg">{t("hero.subtitle")}</p>
            <HeroSearch />

            {verifiedCouponCount > 0 && (
              <div className="mt-6 flex justify-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-success-soft px-4 py-1.5 text-[13px] font-semibold text-success ring-1 ring-inset ring-success/15">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>
                    <strong className="font-extrabold">{verifiedCouponCount}</strong> {t("trust.verifiedCoupons")}
                  </span>
                </span>
              </div>
            )}
          </div>
        </section>

        <Section title={t("section.popularStores")} href="/stores" t={t} icon={Store}>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-6">
            {popularStores.map((store, i) => (
              <StoreCard key={store.id} store={store} couponCount={store._count.coupons} t={t} className={PREMIUM_CARD_HOVER} priority={i < 3} />
            ))}
          </div>
        </Section>

        <section className="relative overflow-hidden border-y border-border bg-surface-alt py-20">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
          <div className="max-w-container mx-auto px-5">
            <SectionHead title={t("section.bestCoupons")} href="/coupons" t={t} icon={Percent} />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {bestCoupons.map((coupon, i) => (
                <CouponCard key={coupon.id} coupon={coupon} store={coupon.store} locale={locale} className={PREMIUM_CARD_HOVER} priority={i < 3} />
              ))}
            </div>
          </div>
        </section>

        <Section title={t("section.categories")} href="/categories" t={t} icon={LayoutGrid}>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} couponCount={categoryCounts[cat.id] ?? 0} locale={locale} />
            ))}
          </div>
        </Section>

        <section className="relative overflow-hidden border-y border-border bg-surface-alt py-20">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
          <div className="max-w-container mx-auto px-5">
            <SectionHead title={t("section.latestDeals")} href="/coupons" t={t} icon={Clock} />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-4">
              {latestDeals.map((coupon) => (
                <CouponCard key={coupon.id} coupon={coupon} store={coupon.store} locale={locale} className={PREMIUM_CARD_HOVER} />
              ))}
            </div>
          </div>
        </section>

        {updatedStores.length > 0 && (
          <Section title="متاجر محدّثة مؤخرًا" href="/stores" t={t} icon={RefreshCw}>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {updatedStores.map((store) => (
                <li key={store.id}>
                  <Link href={storeHubPath(store)} prefetch={false} className="card card-hover group flex h-full min-h-[76px] items-center gap-3 p-3 sm:p-4">
                    <StoreLogoCss name={store.name} logoUrl={store.logoUrl} size={40} className="h-11 w-11 shrink-0 rounded-md ring-1 ring-border" />
                    <span className="min-w-0">
                      <span className="block text-xs text-ink-muted">كود خصم </span>
                      <span className="line-clamp-2 text-sm font-bold leading-snug text-primary transition-colors group-hover:text-accent">{shortStoreName(store.name)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {latestArticles.length > 0 && (
          <Section title={t("section.blog")} href="/blog" t={t} icon={BookOpen}>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {latestArticles.map((article) => (
                <ArticleCard key={article.id} article={article} locale={locale} />
              ))}
            </div>
          </Section>
        )}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}

function Section({
  title, href, t, icon, children,
}: { title: string; href: string; t: (k: string) => string; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <section className="py-20">
      <div className="max-w-container mx-auto px-5">
        <SectionHead title={title} href={href} t={t} icon={icon} />
        {children}
      </div>
    </section>
  );
}

function SectionHead({
  title, href, t, icon: Icon,
}: { title: string; href: string; t: (k: string) => string; icon: LucideIcon }) {
  return (
    <div className="mb-9 flex items-end justify-between gap-4">
      <div className="flex items-center gap-3.5">
        <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent ring-1 ring-inset ring-accent/15 sm:flex">
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-[26px] font-extrabold leading-tight tracking-tight text-primary md:text-[28px]">{title}</h2>
          <span aria-hidden="true" className="mt-2 block h-[3px] w-10 rounded-full bg-gradient-to-r from-accent to-accent-hover" />
        </div>
      </div>
      <Link href={href} className="btn-outline btn-sm shrink-0">{t("viewAll")}</Link>
    </div>
  );
}