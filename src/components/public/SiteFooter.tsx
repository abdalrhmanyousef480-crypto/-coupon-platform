import Link from "next/link";
import { Facebook, Instagram, Twitter, Music2, Ghost } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getTranslator } from "@/lib/i18n";
import { ScrollToTopButton } from "@/components/public/ScrollToTopButton";
import { getSiteSettings } from "@/lib/site-settings";

export async function SiteFooter({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  const prefix = locale === "en" ? "/en" : "";
  const year = new Date().getFullYear();
  const settings = await getSiteSettings();

  const explore = [
    { href: `${prefix}/coupons`, label: t("nav.coupons") },
    { href: `${prefix}/stores`, label: t("nav.stores") },
    { href: `${prefix}/categories`, label: t("nav.categories") },
    { href: `${prefix}/blog`, label: t("nav.blog") },
  ];
  const company = [
    { href: `${prefix}/about`, label: t("nav.about") },
    { href: `${prefix}/contact`, label: t("nav.contact") },
  ];
  const legal = [
    { href: `${prefix}/privacy`, label: locale === "ar" ? "سياسة الخصوصية" : "Privacy Policy" },
    { href: `${prefix}/terms`, label: locale === "ar" ? "الشروط والأحكام" : "Terms & Conditions" },
    { href: `${prefix}/affiliate-disclosure`, label: locale === "ar" ? "إفصاح الشراكة" : "Affiliate Disclosure" },
    { href: `${prefix}/editorial-policy`, label: locale === "ar" ? "سياسة التحرير" : "Editorial Policy" },
    { href: `${prefix}/coupon-verification-policy`, label: locale === "ar" ? "سياسة التحقق من الكوبونات" : "Coupon Verification Policy" },
    { href: `${prefix}/report-coupon`, label: locale === "ar" ? "الإبلاغ عن كود لا يعمل" : "Report a Coupon" },
    { href: `${prefix}/existing-customers-codes`, label: locale === "ar" ? "أكواد للعملاء الحاليين" : "Codes for Existing Customers" },
  ];

  // ما تظهر إلا الأيقونات اللي فعليًا لها رابط محفوظ من لوحة التحكم
  // (/admin/settings) — أفضل من عرض أيقونة لحساب غير موجود أصلًا.
  const social = [
    { href: settings?.facebookUrl, Icon: Facebook, label: "Facebook" },
    { href: settings?.instagramUrl, Icon: Instagram, label: "Instagram" },
    { href: settings?.twitterUrl, Icon: Twitter, label: "X (Twitter)" },
    { href: settings?.tiktokUrl, Icon: Music2, label: "TikTok" },
    { href: settings?.snapchatUrl, Icon: Ghost, label: "Snapchat" },
  ].filter((item): item is { href: string; Icon: typeof Facebook; label: string } => !!item.href);

  return (
    <>
      <ScrollToTopButton />
      <footer className="relative mt-10 bg-accent-deep pb-24 pt-14 text-white/80 md:pb-10 md:pt-20">
        {/* A row of stitches along the top edge, like the hem of a leather label. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-3 border-t-2 border-dashed border-white/25" />
        <div className="mx-auto max-w-container px-5">
          <div className="grid gap-10 lg:grid-cols-[1.35fr_2fr] lg:gap-20">
            <div className="flex flex-col items-center text-center lg:items-start lg:text-start">
              <div className="flex items-center gap-2.5 font-display text-2xl font-extrabold text-white">
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-white/15 text-lg">%</span>
                {t("site.name")}
              </div>
              <p className="mt-4 max-w-xs text-balance text-[15px] leading-relaxed lg:max-w-sm lg:text-wrap">
                {locale === "ar"
                  ? "منصتك الموثوقة للعثور على أفضل أكواد الخصم والعروض من متاجرك المفضلة."
                  : "Your trusted platform for finding the best discount codes and deals."}
              </p>
              {social.length > 0 && (
                <div className="mt-6 flex gap-3">
                  {social.map(({ href, Icon, label }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/35 text-white transition-colors hover:bg-white hover:text-accent"
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-9 border-t border-white/15 pt-9 md:grid-cols-4 lg:border-0 lg:pt-0">
              <FooterCol title={locale === "ar" ? "استكشف" : "Explore"} items={explore} />
              <FooterCol title={locale === "ar" ? "الشركة" : "Company"} items={company} />
              <FooterCol title={locale === "ar" ? "قانوني" : "Legal"} items={legal} wide />
            </div>
          </div>

          <div className="mt-10 border-t border-white/15 pt-6 text-center text-[13px] leading-relaxed md:mt-14 md:flex md:items-baseline md:justify-between md:gap-10 md:text-start">
            <p className="shrink-0 text-white">© {year} {t("site.name")}. {t("footer.rights")}</p>
            <p className="mx-auto mt-2 max-w-xs text-balance text-white/70 md:mx-0 md:mt-0 md:max-w-none">
              {locale === "ar"
                ? "قد نحصل على عمولة عند استخدامك لبعض الروابط في هذا الموقع، دون أي تكلفة إضافية عليك."
                : "We may earn a commission when you use some links on this site, at no extra cost to you."}
            </p>
          </div>

          {/* Who built the site (owner's request). nofollow: a credit repeated on every page is not an editorial link. */}
          <p className="mt-6 text-center text-[13.5px] leading-relaxed text-white/80">
            {locale === "ar" ? "صُمّم هذا الموقع وبُني بعناية على يد " : "Designed and built with care by "}
            <a
              href="https://cabratech.company/"
              target="_blank"
              rel="nofollow noopener"
              className="inline-block py-1 font-bold text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
            >
              {locale === "ar" ? "كابرا تك" : "Cabratech"}
            </a>
          </p>
        </div>
      </footer>
    </>
  );
}

function FooterCol({ title, items, wide }: { title: string; items: { href: string; label: string }[]; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2" : undefined}>
      <div className="mb-2 text-base font-extrabold text-white">{title}</div>
      <ul className={wide ? "grid grid-cols-2 gap-x-6" : undefined}>
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              prefetch={false}
              className="block py-2 text-[14.5px] leading-snug text-white/80 underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
