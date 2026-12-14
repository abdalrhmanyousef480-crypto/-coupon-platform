import Link from "next/link";
import { storeHubPath } from "@/lib/store-hub";
import Image from "next/image";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn, formatDate, readingTime } from "@/lib/utils";
import { StoreLogo } from "@/components/ui/StoreLogo";
import { StoreLogoCss } from "@/components/ui/StoreLogoCss";

type Locale = "ar" | "en";

// prefetch={false} على الثلاث كروت هون مقصود: بتترندر جوا .map() بشبكات
// كبيرة (الرئيسية، /stores، /categories، /blog) — الـ prefetch الافتراضي
// بـ next/link (true) بيطلق RSC fetch منفصل لكل رابط ظاهر بمجرد ما يدخل
// الـ viewport، وصفحات مو محفوظة أصلًا بكاش ISR (أول زيارة/بعد انتهاء
// revalidate=3600) بتعمل رندر سيرفر كامل + استعلامات Prisma حقيقية لكل
// طلب. قِست فعليًا (performance.getEntriesByType('resource') فلتر _rsc=)
// على الرئيسية: 47 طلب prefetch متزامن، 30 منها أخذت أكتر من 3 ثواني —
// نفس فئة مشكلة "Prisma pool exhaustion" المذكورة بـ CLAUDE.md (كانت وقت
// البناء على Vercel، وهذي نسخة منها وقت التصفح الفعلي). الزائر لسه يقدر
// يفتح أي كارت عادي بالضغط عليه، بس بدون الجلب المسبق التلقائي بالخلفية.
/* ---------------- StoreCard ---------------- */
export function StoreCard({
  store, couponCount, t, className, priority, cssLogo,
}: {
  store: { slug: string; name: string; logoUrl: string; hubCouponSlug?: string | null };
  couponCount: number;
  t: (key: string) => string;
  className?: string;
  priority?: boolean;
  /** Logo as CSS background (not indexable as an image): use on store/coupon pages. */
  cssLogo?: boolean;
}) {
  return (
    <Link href={storeHubPath(store)} prefetch={false} className={cn("card card-hover group flex flex-col items-center gap-3 p-5 text-center", className)}>
      {cssLogo ? (
        <StoreLogoCss
          name={store.name}
          logoUrl={store.logoUrl}
          size={44}
          className="w-16 h-16 rounded-md ring-1 ring-border transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <StoreLogo
          name={store.name}
          logoUrl={store.logoUrl}
          size={44}
          priority={priority}
          className="w-16 h-16 rounded-md ring-1 ring-border transition-transform duration-300 group-hover:scale-105"
        />
      )}
      <div className="font-bold text-sm text-primary">{store.name}</div>
      <div className="text-xs text-ink-muted">{couponCount} {t("store.couponsCount")}</div>
    </Link>
  );
}

/* ---------------- CategoryCard ---------------- */
export function CategoryCard({
  category, couponCount, locale,
}: {
  category: { slug: string; name: string; nameAr: string; icon: string };
  couponCount: number;
  locale: Locale;
}) {
  const IconComp = (Icons[toPascalCase(category.icon) as keyof typeof Icons] || Icons.Tag) as LucideIcon;
  const name = locale === "ar" ? category.nameAr : category.name;
  return (
    <Link href={`/category/${category.slug}`} prefetch={false} className="card card-hover group flex flex-col items-start gap-3 p-5">
      <div className="w-11 h-11 rounded-md bg-accent-soft text-accent flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
        <IconComp className="h-5 w-5" />
      </div>
      <div className="font-bold text-sm text-primary">{name}</div>
      <div className="text-xs text-ink-muted">{couponCount} {locale === "ar" ? "كوبون" : "coupons"}</div>
    </Link>
  );
}

function toPascalCase(str: string) {
  return str.split("-").map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join("");
}

/* ---------------- ArticleCard ---------------- */
export function ArticleCard({
  article, categoryName, locale,
}: {
  article: {
    slug: string; title: string; titleAr: string;
    excerpt: string; excerptAr: string; featuredImage: string;
    publishedAt: Date | null; content: string; contentAr: string;
  };
  categoryName?: string;
  locale: Locale;
}) {
  const title = locale === "ar" ? article.titleAr : article.title;
  const excerpt = locale === "ar" ? article.excerptAr : article.excerpt;
  const content = locale === "ar" ? article.contentAr : article.content;

  return (
    <Link href={`/blog/${article.slug}`} prefetch={false} className="card card-hover group overflow-hidden flex flex-col">
      <div className="relative w-full aspect-[16/10] bg-surface-alt overflow-hidden">
        {/\/storage\/v1\/object\/public\/store-logos\/stores\//.test(article.featuredImage) ? (
          // Store-logo cover → small noimageindex copy (never competes with coupon images).
          <img src={`/images/logo?w=192&src=${encodeURIComponent(article.featuredImage)}`} alt={title} loading="lazy" decoding="async"
            className="absolute inset-0 m-auto h-1/2 w-1/2 object-contain" />
        ) : (
          <Image src={article.featuredImage} alt={title} fill className="object-cover transition-transform duration-500 ease-out group-hover:scale-105" />
        )}
      </div>
      <div className="p-[18px] flex flex-col gap-2.5 flex-1">
        {categoryName && <span className="badge-accent self-start">{categoryName}</span>}
        <h3 className="font-bold text-base text-primary leading-snug transition-colors group-hover:text-accent">{title}</h3>
        <p className="text-[13.5px] text-ink-muted leading-relaxed line-clamp-2">{excerpt}</p>
        <div className="flex items-center gap-2 text-xs text-ink-faint mt-auto pt-2">
          {article.publishedAt && <span>{formatDate(article.publishedAt, locale)}</span>}
          <span>·</span>
          <span>{readingTime(content, locale)}</span>
        </div>
      </div>
    </Link>
  );
}
