"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Menu, X } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getTranslator } from "@/lib/i18n";
import { NightGlow } from "@/components/public/NightGlow";
import { ThemeToggle } from "@/components/public/ThemeToggle";

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  const prefix = locale === "en" ? "/en" : "";
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: prefix || "/", label: t("nav.home") },
    { href: `${prefix}/coupons`, label: t("nav.coupons") },
    { href: `${prefix}/stores`, label: t("nav.stores") },
    { href: `${prefix}/categories`, label: t("nav.categories") },
    { href: `${prefix}/blog`, label: t("nav.blog") },
    { href: `${prefix}/about`, label: t("nav.about") },
  ];

  const mobileNavItems = [
    { href: prefix || "/", label: t("nav.home") },
    { href: `${prefix}/stores`, label: t("nav.stores") },
    { href: `${prefix}/coupons`, label: t("nav.coupons") },
    { href: `${prefix}/categories`, label: t("nav.categories") },
    { href: `${prefix}/blog`, label: t("nav.blog") },
  ];
  const mobileSmallItems = [
    { href: `${prefix}/about`, label: t("nav.about") },
    { href: `${prefix}/contact`, label: t("nav.contact") },
  ];

  // Store and category pages light up the section they belong to.
  const pathname = usePathname() || "/";
  const section = pathname.startsWith("/store/") ? "/stores" : pathname.startsWith("/category/") ? "/categories" : pathname;
  const isCurrent = (href: string) => (href === "/" ? section === "/" : section === href || section.startsWith(`${href}/`));

  useEffect(() => {
    if (!mobileOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <NightGlow />
      <header className="sticky top-0 z-40 bg-bg/90 backdrop-blur border-b border-border">
        <div className="max-w-container mx-auto px-5 md:px-8 h-[72px] flex items-center gap-6">
          <Link href={prefix || "/"} prefetch={false} className="flex items-center gap-2 font-display font-extrabold text-xl text-primary shrink-0">
            <span className="w-[34px] h-[34px] rounded-md bg-primary text-white flex items-center justify-center text-base">%</span>
            {t("site.name")}
          </Link>

          <nav className="hidden md:flex items-center gap-1 flex-1" aria-label="Primary">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} prefetch={false} className="px-3.5 py-2 rounded-full text-[14.5px] font-medium hover:bg-surface-alt hover:text-primary transition-colors">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 md:gap-2.5 ms-auto">
            <form
              action={`${prefix}/coupons`}
              className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full border border-border-strong text-ink-muted text-sm min-w-[200px] focus-within:border-ink-faint transition-colors"
            >
              <button
                type="submit"
                aria-label={locale === "ar" ? "بحث" : "Search"}
                className="shrink-0 hover:text-primary transition-colors"
              >
                <Search className="h-4 w-4" />
              </button>
              <input
                type="text"
                name="q"
                placeholder={t("search.placeholder")}
                aria-label={t("search.placeholder")}
                className="flex-1 min-w-0 bg-transparent border-none outline-none text-ink placeholder:text-ink-muted"
              />
            </form>
          
            <ThemeToggle />
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-alt transition-colors"
              aria-label={locale === "ar" ? "القائمة" : "Menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu: a swing tag that drops in from the top on its string. Sits outside
          <header> so its stacking context isn't affected by the header's backdrop-blur. */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-accent-deep/95 transition-opacity duration-300 md:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <div
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={locale === "ar" ? "القائمة" : "Menu"}
        onClick={(e) => { if (!(e.target as HTMLElement).closest("[data-menu-tag]")) setMobileOpen(false); }}
        className={`menu-drop fixed inset-0 z-[60] overflow-y-auto overflow-x-hidden overscroll-contain px-8 pb-8 md:hidden ${mobileOpen ? "is-open" : ""}`}
      >
        <div className="menu-slide relative mx-auto max-w-[340px] pt-12">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 z-10 mx-auto h-[78px] w-0.5 bg-white/70" />
          <div data-menu-tag className="tag-shadow">
            <div className="menu-paper bg-surface px-6 pb-6 pt-16 text-center">
              <form
                action={`${prefix}/coupons`}
                className="flex h-[50px] items-center gap-2.5 rounded-sm bg-accent-soft px-4 text-accent focus-within:ring-2 focus-within:ring-accent"
              >
                <button type="submit" aria-label={locale === "ar" ? "بحث" : "Search"} className="shrink-0">
                  <Search className="h-[18px] w-[18px]" />
                </button>
                <input
                  type="text"
                  name="q"
                  placeholder={t("search.placeholder")}
                  aria-label={t("search.placeholder")}
                  className="min-w-0 flex-1 border-none bg-transparent text-[16px] text-ink outline-none placeholder:text-accent"
                />
              </form>

              <nav aria-label="Mobile">
                <div className="divide-y divide-border py-3">
                  {mobileNavItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={false}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isCurrent(item.href) ? "page" : undefined}
                      className={`block pb-2.5 pt-3.5 text-[25px] font-extrabold leading-snug transition-colors active:text-accent ${isCurrent(item.href) ? "text-accent" : "text-primary"}`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
                <div className="flex justify-center gap-6 border-t-2 border-dashed border-accent pt-3">
                  {mobileSmallItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={false}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isCurrent(item.href) ? "page" : undefined}
                      className={`px-2 py-2 text-[15px] font-bold transition-colors ${isCurrent(item.href) ? "text-accent" : "text-ink-muted"}`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </nav>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="menu-close mx-auto mt-7 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/60 text-white"
          aria-label={locale === "ar" ? "إغلاق" : "Close"}
        >
          <X className="h-6 w-6" />
        </button>
      </div>
    </>
  );
}
