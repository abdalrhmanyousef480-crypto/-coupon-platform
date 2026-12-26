import Image from "next/image";
import Link from "next/link";
import type { Category, Coupon, Store } from "@prisma/client";
import { ShieldCheck, Copy, CircleDollarSign, ExternalLink, BookOpen, ArrowLeft, BadgeCheck } from "lucide-react";
import { getTranslator } from "@/lib/i18n";
import {
  SITE_URL, SITE_NAME, COUPON_IMAGE_VERSION, breadcrumbJsonLd, faqJsonLd, offerJsonLd, howToJsonLd,
  storeBrandName, storeHeading, isExpired, storeInfoJsonLd,
} from "@/lib/seo";
import { couponAnchorId, pickHubImage, storeHubPath, storePrefersCouponImage } from "@/lib/store-hub";
import { couponImageSrc } from "@/lib/coupon-image";
import { formatDate } from "@/lib/utils";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { Breadcrumbs } from "@/components/public/Breadcrumbs";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import { RibbonTitle } from "@/components/home/RibbonTitle";
import { MerchantReferences } from "@/components/public/MerchantReferences";
import { StoreLogoCss } from "@/components/ui/StoreLogoCss";
import { HubCodeActions } from "@/components/public/HubCodeActions";
import { StoreInfoSection } from "@/components/public/StoreInfoSection";
import { StickyCodeBar } from "@/components/public/StickyCodeBar";
import { ExpandableText } from "@/components/public/ExpandableText";
import type { StoreInfo } from "@/lib/store-info";

type StoreWithCount = Store & { _count: { coupons: number } };

export interface StoreHubViewProps {
  store: Store;
  categories: Category[];
  /** Published coupons of the store, already in display priority order. */
  coupons: Coupon[];
  /** Path of this page (the hub). */
  hubPath: string;
  /** Slug of the coupon whose URL hosts the hub, or null when it is the store URL. */
  hubCouponSlug: string | null;
  relatedStores: StoreWithCount[];
  faqItems: { question: string; answer: string }[];
  /** Shopping info from the merchant's official site (null = section hidden). */
  storeInfo?: StoreInfo | null;
  tips?: { paragraphs: string[]; sources?: { label: string; url: string }[] } | null;
  guideSlug?: string | null;
  editorialLinks?: { slug: string; name: string; hubCouponSlug?: string | null }[];
}

export function couponImageUrl(store: Store, coupon: Coupon): string | null {
  return couponImageSrc(store.slug, coupon, { siteUrl: SITE_URL, version: COUPON_IMAGE_VERSION });
}

export function storeImageUrl(store: Store): string {
  return store.cardImageUrl || `${SITE_URL}/store/${store.slug}/card-image?v=2`;
}

function imageAlt(store: Store, coupon: Coupon): string {
  return coupon.code?.trim()
    ? `كود خصم ${storeBrandName(store.name)} ${coupon.code.trim()}`
    : `عرض ${storeBrandName(store.name)} ${coupon.discountLabel}`;
}

function merchantSite(website: string): { url: string; host: string } | null {
  try {
    const parsed = new URL(website);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return { url: website, host: parsed.hostname.replace(/^www\./, "") };
    }
  } catch {
    // Legacy store data may contain an invalid URL.
  }
  return null;
}

/** The code-proof screenshot is a second image on the page: serve it through the
 *  noimageindex proxy so Google Images keeps the coupon card as the page image. */
function proofImageSrc(url: string): string {
  return /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/store-logos\//.test(url)
    ? `/images/logo?w=840&src=${encodeURIComponent(url)}`
    : url;
}

/** Ordered images of the hub: every existing image keeps its own URL. */
export function hubImages(store: Store, coupons: Coupon[], hubCouponSlug: string | null) {
  const active = coupons.filter((c) => !isExpired(c.expiresAt));
  const primary = pickPrimary(active, hubCouponSlug);
  const hasActiveCode = active.some((c) => c.type === "CODE" && Boolean(c.code?.trim()));
  const pick = pickHubImage({
    source: store.hubImageSource,
    hubCouponSlug,
    hasActiveCode,
    preferCoupon: storePrefersCouponImage(store, primary),
    activeCouponSlugs: active.map((c) => c.slug),
    primarySlug: primary?.slug ?? null,
  });
  const altCoupon = primary;
  const main = !pick || !altCoupon ? null
    : pick.kind === "store"
      ? { url: storeImageUrl(store), alt: imageAlt(store, altCoupon), width: 1200 }
      : (() => {
          const c = active.find((x) => x.slug === pick.slug)!;
          const url = couponImageUrl(store, c);
          return url ? { url, alt: imageAlt(store, c), width: 800 } : null;
        })();
  return { main: main ? [main] : [] };
}

export function pickPrimary(active: Coupon[], hubCouponSlug: string | null): Coupon | undefined {
  return (hubCouponSlug && active.find((c) => c.slug === hubCouponSlug))
    || active.find((c) => c.type === "CODE" && Boolean(c.code?.trim()))
    || active[0];
}

export function StoreHubView({
  store, categories, coupons, hubPath, hubCouponSlug, relatedStores, faqItems, storeInfo = null, tips, guideSlug, editorialLinks = [],
}: StoreHubViewProps) {
  const locale = "ar" as const;
  const t = getTranslator(locale);
  const brand = storeBrandName(store.name);
  const primaryCategory = categories[0];
  const active = coupons.filter((c) => !isExpired(c.expiresAt));
  const primary = pickPrimary(active, hubCouponSlug);
  const others = active.filter((c) => c.id !== primary?.id);
  const images = hubImages(store, coupons, hubCouponSlug);
  const site = merchantSite(store.website);
  const hubUrl = `${SITE_URL}${hubPath}`;

  // Owner decision (Nov 2026): one H1 pattern on every store page —
  // "كود خصم <المتجر>", no code in it. The code card below carries the code.
  const heading = storeHeading(store.name, store.slug);
  const h1 = heading.phrase;

  const lastVerifiedAt = active.filter((c) => c.isVerified && c.manuallyVerifiedAt)
    .reduce<Date | null>((latest, c) => (!latest || c.manuallyVerifiedAt! > latest ? c.manuallyVerifiedAt : latest), null);
  const lastUpdatedAt = active.reduce<Date | null>((latest, c) => (!latest || c.updatedAt > latest ? c.updatedAt : latest), null);
  const statusDate = lastVerifiedAt ?? lastUpdatedAt;

  const codeCount = active.length;
  const countLabel = codeCount === 1 ? "كوبون فعّال واحد" : codeCount === 2 ? "كوبونان فعّالان" : `${codeCount} كوبونات فعّالة`;

  const primaryCode = primary?.type === "CODE" ? primary.code?.trim() : null;
  const howToSteps = primaryCode
    ? [`انسخ كود الخصم "${primaryCode}" بالضغط على زر النسخ`, `انتقل إلى متجر ${store.name} وأضف منتجاتك إلى السلة`, "الصق الكود في خانة كود الخصم عند الدفع وتأكد من ظهور التخفيض"]
    : [`اذهب إلى العرض عبر متجر ${store.name}`, "أضف المنتجات التي تريدها إلى سلة التسوق", "أكمل الشراء — الخصم يُطبّق تلقائيًا بدون كود"];

  const breadcrumbItems = [
    { name: t("nav.stores"), path: "/stores" },
    ...(primaryCategory ? [{ name: primaryCategory.nameAr, path: `/category/${primaryCategory.slug}` }] : []),
    { name: store.name, path: hubPath },
  ];
  const jsonLd = [
    breadcrumbJsonLd(breadcrumbItems),
    faqJsonLd(faqItems),
    // One image per page: only the main Offer carries an image, and it is the page image.
    ...active.map((c) => offerJsonLd(c, store, c.id === primary?.id ? hubUrl : `${hubUrl}#${couponAnchorId(c.slug)}`, c.id === primary?.id ? images.main[0]?.url ?? null : null)),
    howToJsonLd({ name: `طريقة استخدام كود خصم ${brand}`, steps: howToSteps }),
    storeInfoJsonLd(store, storeInfo, hubUrl),
    images.main[0] ? {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${hubUrl}#webpage`,
      url: hubUrl,
      primaryImageOfPage: {
        "@type": "ImageObject",
        contentUrl: images.main[0].url,
        url: images.main[0].url,
        width: images.main[0].width,
        height: images.main[0].width,
        caption: `${images.main[0].alt} - ${SITE_NAME.ar}`,
        creditText: SITE_NAME.ar,
        creator: { "@type": "Organization", name: SITE_NAME.ar, url: SITE_URL },
        copyrightNotice: `© ${SITE_NAME.ar}`,
        // Google "image metadata" asks for both once credits are present.
        license: `${SITE_URL}/terms`,
        acquireLicensePage: `${SITE_URL}/contact`,
      },
    } : null,
  ].filter(Boolean);

  const destination = (c: Coupon) => c.affiliateUrl || c.storeUrl || store.website;
  
  const hasSeveralCodes = Boolean(primary) && others.length > 0;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader locale={locale} />
      <main className="overflow-x-clip bg-bg">
        <section className="bg-accent text-white dark:bg-surface-alt">
          <div className={`max-w-container mx-auto px-5 pt-6 md:pb-10 md:pt-8 ${hasSeveralCodes ? "pb-5" : "pb-7"}`}>
            <div className="[&_a]:text-white/75 [&_a:hover]:text-white [&_*]:text-white/90">
              <Breadcrumbs items={[
                { label: t("nav.stores"), href: "/stores" },
                ...(primaryCategory ? [{ label: primaryCategory.nameAr, href: `/category/${primaryCategory.slug}` }] : []),
                { label: store.name },
              ]} />
            </div>
            <div className="flex items-center gap-4 md:gap-6">
              {/* The store's logo as a swing tag, like the popular stores on the homepage. */}
              <div className="relative shrink-0 pt-6 md:pt-8">
                <span aria-hidden="true" className="absolute inset-x-0 top-0 z-10 mx-auto h-10 w-0.5 bg-white/60 md:h-12" />
                <div className="tag-shadow">
                  <div className="tag-paper w-[92px] bg-logo px-2 pb-2 pt-7 md:w-[120px] md:px-2.5 md:pb-2.5">
                    <StoreLogoCss name={store.name} logoUrl={store.logoUrl} size={76} className="aspect-square w-full rounded-sm" />
                  </div>
                </div>
              </div>
              <div className="min-w-0 pt-6 md:pt-8">
                {/* Same H1 text on two deliberate lines, so a store name never splits next to the logo. */}
                <h1 className="font-extrabold text-white">
                  <StoreTitle phrase={h1} />
                  {heading.fullName && (
                    <span className="block text-base font-bold text-white/70 md:text-xl">{heading.fullName}</span>
                  )}
                </h1>
              </div>
            </div>
            {primary && (
              <div className="mt-4 max-w-2xl">
                <ExpandableText text={primary.descriptionAr}
                  className="text-[15px] leading-relaxed text-white/80 md:text-base" buttonClassName="text-white" />
              </div>
            )}
            <div className={`flex flex-wrap gap-x-5 gap-y-1 md:mt-4 ${hasSeveralCodes ? "mt-2.5" : "mt-4"}`}>
              {codeCount > 0 && (
                <span className="text-sm font-bold">{countLabel}</span>
              )}
              {statusDate && (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {lastVerifiedAt ? "تحقق يدوي" : "آخر تحديث"} · {formatDate(statusDate, locale)}
                </span>
              )}
            </div>
          </div>
        </section>

        <div className={`max-w-container mx-auto flex flex-wrap items-start gap-7 px-5 pb-16 md:mt-8 ${hasSeveralCodes ? "mt-4" : "mt-6"}`}>
          <div className="min-w-0 flex-[999_1_560px] space-y-10">
            {!primary ? (
              <p className="rounded-lg border border-dashed border-border bg-surface py-10 text-center text-ink-muted">
                لا توجد كوبونات متاحة حاليًا لمتجر {store.name}
              </p>
            ) : !hasSeveralCodes ? (
              <CodeCard coupon={primary} heading={cardHeading(primary)} brand={brand} href={destination(primary)} main />
            ) : (
              /* Two codes or more: one ticket with a tear line between the codes, so every
                 code is in view at once (owner's pick, 26 Dec 2026). */
              <div className="tag-shadow">
                <CodeCard coupon={primary} heading={cardHeading(primary)} brand={brand} href={destination(primary)} main part="first" />
                <section aria-labelledby="more-codes">
                  <h2 id="more-codes" className="sr-only">كوبونات فعّالة أخرى</h2>
                  {others.map((c, i) => (
                    <CodeCard key={c.id} coupon={c} heading={otherCardHeading(c)} brand={brand} href={destination(c)}
                      part={i === others.length - 1 ? "last" : "middle"} />
                  ))}
                </section>
              </div>
            )}

            {/* Quick facts from the store's shopping info, under the last code. */}
            {primary && storeInfo && storeInfo.highlights.length > 0 && (
              <ul aria-label={`مميزات التسوق من ${brand}`} className="!mt-5 flex flex-wrap gap-x-5 gap-y-2">
                {storeInfo.highlights.slice(0, 3).map((h) => (
                  <li key={h} className="inline-flex items-center gap-1.5 text-[14.5px] font-bold text-primary">
                    <BadgeCheck className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />{h}
                  </li>
                ))}
              </ul>
            )}

            {images.main.length > 0 && (
              <section aria-label={`صورة كود خصم ${store.name}`} className="mx-auto max-w-[420px]">
                {images.main.map((img, i) => (
                  <figure key={img.url}>
                    <Image src={img.url} alt={img.alt} width={img.width} height={img.width} unoptimized loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "auto"}
                      className="h-auto w-full rounded-md shadow-lg" />
                    <figcaption className="px-1 pt-3 text-center text-sm text-ink-muted">{img.alt}</figcaption>
                  </figure>
                ))}
              </section>
            )}

            {/* Proof screenshot: served from Supabase Storage, whose x-robots-tag
                keeps it out of Google Images, so it never competes with the
                coupon image above. */}
            {primary?.proofImageUrl && primary.proofCheckedAt && (
              <section aria-labelledby="code-proof" className="mx-auto max-w-[420px] rounded-md bg-surface-alt p-5">
                <h2 id="code-proof" className="flex items-center gap-2 text-lg font-extrabold text-primary">
                  <ShieldCheck className="h-5 w-5 text-success" aria-hidden="true" /> إثبات تجربة الكود
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                  جرّبنا {isCode(primary) ? <>كود <span dir="ltr" className="font-code font-bold text-primary">{primary.code}</span></> : "العرض"} على متجر {brand} بتاريخ {formatDate(primary.proofCheckedAt, locale)}، وانطبق الخصم في السلة كما في الصورة.
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={proofImageSrc(primary.proofImageUrl)} alt={`سكرين شوت تجربة كود خصم ${brand} في سلة المتجر`} loading="lazy" decoding="async"
                  className="mt-3 h-auto max-h-[560px] w-full rounded-md border border-border object-contain" />
              </section>
            )}

            {/* Shopping info sits after the coupon image: the image stays right
                under the codes (owner decision 11 Nov 2026). */}
            {storeInfo && <StoreInfoSection info={storeInfo} brand={brand} />}

            <section aria-label="لماذا كوبون نور" className="grid grid-cols-3 divide-x divide-x-reverse divide-border-strong rounded-md bg-surface-alt py-5">
              {[
                { icon: ShieldCheck, label: "تحقق يدوي من الأكواد" },
                { icon: Copy, label: "نسخ بضغطة واحدة" },
                { icon: CircleDollarSign, label: "مجاني بالكامل" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="px-2 text-center">
                  <Icon className="mx-auto h-[26px] w-[26px] text-accent" strokeWidth={1.75} aria-hidden="true" />
                  <p className="mt-2 text-[13px] font-bold leading-snug text-primary md:text-[15px]">{label}</p>
                </div>
              ))}
            </section>

            <section aria-labelledby="how-to">
              <div className="flex"><RibbonTitle id="how-to" wrap>طريقة استخدام كوبون {brand}</RibbonTitle></div>
              <ol className="mt-6 grid md:grid-cols-3 md:gap-8">
                {howToSteps.map((step, i) => (
                  <li key={i} className="relative flex gap-4 pb-7 last:pb-0 md:block md:pb-0">
                    {/* Stitches from this step to the next one. */}
                    {i < howToSteps.length - 1 && (
                      <span aria-hidden="true" className="absolute bottom-0 start-5 top-[42px] border-s-2 border-dashed border-accent md:-end-8 md:bottom-auto md:start-[42px] md:top-5 md:border-s-0 md:border-t-2" />
                    )}
                    <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-accent text-lg font-extrabold text-white">{i + 1}</span>
                    <p className="pt-2 text-base leading-relaxed text-ink md:mt-2">{step}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="faq">
              <div className="mb-5 flex"><RibbonTitle id="faq" wrap>أسئلة شائعة حول {brand}</RibbonTitle></div>
              <FaqAccordion items={faqItems} />
            </section>
          </div>

          <aside className="min-w-0 flex-[1_1_300px] space-y-4 md:mt-0">
            <section aria-labelledby="about-store" className="rounded-md bg-surface-alt p-5 md:p-6">
              <h2 id="about-store" className="text-xl font-extrabold text-primary">{t("store.about")} {store.name}</h2>
              <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink/90">
                <p>{store.descriptionAr}</p>
                {tips?.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
              </div>
              {tips?.sources && tips.sources.length > 0 && (
                <div className="mt-3 text-sm text-ink-muted">
                  <MerchantReferences sources={tips.sources} />
                </div>
              )}
              {site && (
                <a href={site.url} target="_blank" rel="noopener noreferrer"
                  className="mt-5 flex h-12 items-center justify-center gap-2 rounded-sm bg-primary text-[15px] font-extrabold text-white transition-colors hover:bg-primary-hover">
                  زيارة موقع {brand} <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </section>

            {guideSlug && (
              <Link href={`/blog/${guideSlug}`} className="group flex items-center gap-3 rounded-md bg-surface-alt p-5">
                <BookOpen className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <span className="flex-1 text-sm font-bold text-primary">دليل متجر {store.name}: المنتجات والدفع والشحن</span>
                <ArrowLeft className="h-4 w-4 text-ink-faint" aria-hidden="true" />
              </Link>
            )}

            {editorialLinks.length > 0 && (
              <nav aria-label="متاجر مكملة" className="rounded-md bg-surface-alt p-5">
                <h2 className="text-lg font-extrabold text-primary">اكتشف متاجر أخرى</h2>
                <ul className="mt-2 space-y-1">
                  {editorialLinks.map((item) => (
                    <li key={item.slug}>
                      <Link href={item.hubCouponSlug ? `/store/${item.slug}/coupon/${item.hubCouponSlug}` : `/store/${item.slug}`} prefetch={false}
                        className="block py-1.5 text-sm font-bold text-primary hover:text-accent">{item.name}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </aside>

          {relatedStores.length > 0 && (
            <section aria-labelledby="related-stores" className="w-full">
              <div className="flex"><RibbonTitle id="related-stores" wrap>متاجر مشابهة</RibbonTitle></div>
              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
                {relatedStores.map((s) => (
                  <Link key={s.id} href={storeHubPath(s)} prefetch={false} className="group flex items-center gap-3">
                    <StoreLogoCss name={s.name} logoUrl={s.logoUrl} size={64} className="h-14 w-14 rounded-full ring-1 ring-border md:h-16 md:w-16" />
                    <div className="min-w-0">
                      <div className="text-[15px] font-bold leading-snug text-primary group-hover:text-accent">{s.name}</div>
                      <div className="mt-0.5 text-[13px] text-ink-muted">{s._count.coupons} {t("store.couponsCount")}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      {primary && (
        <StickyCodeBar couponId={primary.id} code={primary.type === "CODE" ? primary.code : null}
          storeName={brand} href={destination(primary)} targetId={couponAnchorId(primary.slug)} />
      )}
      <SiteFooter locale={locale} />
    </>
  );
}

const TITLE_LEAD = "كود خصم ";

/** "كود خصم" small, the store name large under it; longer names get a smaller size. */
export function StoreTitle({ phrase }: { phrase: string }) {
  const lead = phrase.startsWith(TITLE_LEAD) ? TITLE_LEAD : "";
  const name = phrase.slice(lead.length);
  // "ماي بروتين Myprotein": when it needs two lines, break between the two languages.
  const parts = name.match(/^([\u0600-\u06FF\s/-]+?)\s+([(A-Za-z].*)$/)?.slice(1) ?? [name];
  const longest = Math.max(...parts.map((p) => p.length));
  const size = name.length <= 11 ? "text-[min(8.4vw,33px)] md:text-[46px]"
    : longest <= 14 ? "text-[min(7vw,28px)] md:text-[44px]"
    : "text-[min(5.9vw,24px)] md:text-[40px]";
  return (
    <>
      {lead && <span className="block text-[19px] font-bold leading-snug text-white/85 md:text-2xl">{lead}</span>}
      <span className={`block text-balance leading-tight ${size}`}>
        {parts.length === 2 ? <><span className="inline-block">{parts[0]}</span>{" "}<span className="inline-block">{parts[1]}</span></> : name}
      </span>
    </>
  );
}

const isCode = (c: Coupon) => c.type === "CODE" && Boolean(c.code?.trim());

/** Main card heading (owner decision): fixed text, no store name or code repeated. */
function cardHeading(c: Coupon): string {
  return isCode(c) ? "كود خصم فعال لجميع العملاء" : "عرض فعال لجميع العملاء";
}

/** Other codes (owner decision, 6 Nov): their own editable title, so they differ. */
function otherCardHeading(c: Coupon): string {
  return c.titleAr?.replace(/\s*[|｜]\s*/g, " ").trim() || cardHeading(c);
}

// -mt-px: the parts overlap by a pixel so no seam shows between them.
const PARTS = {
  first: "ticket-first rounded-t-md",
  middle: "ticket-middle -mt-px",
  last: "ticket-last -mt-px rounded-b-md",
};

/** One code: a ticket of its own, or one part of the ticket that holds all the store's codes. */
function CodeCard({ coupon, heading, brand, href, main = false, part }: {
  coupon: Coupon; heading: string; brand: string; href: string; main?: boolean; part?: keyof typeof PARTS;
}) {
  const pill = isCode(coupon) ? "كوبون فعال" : "عرض فعال";
  const Heading = main ? "h2" : "h3";
  return (
    <article
      id={couponAnchorId(coupon.slug)}
      aria-label={heading}
      className={`scroll-mt-24 ${part ? `bg-surface px-5 md:px-7 ${PARTS[part]}` : ""}`}
    >
      <div className={part ? `py-4 md:py-6 ${part === "first" ? "" : "border-t-2 border-dashed border-border-strong"}` : undefined}>
        <HubCodeActions couponId={coupon.id} code={coupon.type === "CODE" ? coupon.code : null} storeName={brand} href={href} joined={Boolean(part)}>
          <div className={part ? "flex items-baseline justify-between gap-3" : undefined}>
            <Heading className="text-[min(4vw,17px)] font-extrabold leading-snug text-primary md:text-xl">{heading}</Heading>
            <span className={`block shrink-0 text-[13.5px] font-bold text-success md:text-[15px] ${part ? "" : "mt-0.5"}`}>{pill}</span>
          </div>
        </HubCodeActions>
      </div>
    </article>
  );
}
