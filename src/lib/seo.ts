// ============================================================
// SEO UTILITY SYSTEM — مركز التحكم بكل الـ Metadata بالموقع
// ============================================================
// المبدأ: كل صفحة SEO تجيب بياناتها من قاعدة البيانات (Store,
// Coupon, Category, Article)، ولو الحقول اليدوية (seoTitle,
// seoDescription) فاضية، نولّد قيمة افتراضية ذكية هون —
// بدل ما تكون فاضية أو مكررة بكل الموقع.
//
// هذا الملف يُستخدم من generateMetadata() بكل صفحة (راجع أي
// page.tsx تحت src/app) — نمط Next.js الرسمي للـ Dynamic Metadata.
// ============================================================

import type { Metadata } from "next";
import type { Store, Coupon, Category, Article, Prisma } from "@prisma/client";
import { formatDate } from "@/lib/utils";
import type { StoreInfo } from "@/lib/store-info";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.couponsnoor.com").replace(/\/+$/, "");

/** Accept same-origin canonical targets; reject external, credentialed or parameterized URLs. */
export function canonicalUrlFor(path: string, override?: string | null): string {
  const fallback = `${SITE_URL}${path}`;
  if (!override?.trim()) return fallback;
  try {
    const url = new URL(override.trim());
    const expected = new URL(fallback);
    if (url.origin !== expected.origin || url.username || url.password || url.search) return fallback;
    url.hash = "";
    if (url.pathname !== "/") url.pathname = url.pathname.replace(/\/+$/, "");
    return url.href;
  } catch {
    return fallback;
  }
}

export function isSelfCanonical(path: string, override?: string | null): boolean {
  return new URL(canonicalUrlFor(path, override)).href === new URL(`${SITE_URL}${path}`).href;
}

/** Same active, published content rule for page indexability and the sitemap. */
export function activePublishedCouponsWhere(now = new Date()): Prisma.CouponWhereInput {
  return { isPublished: true, OR: [{ expiresAt: null }, { expiresAt: { gte: now } }] };
}
export const SITE_NAME = { ar: "كوبون نور", en: "Couponeta" };
// Measurement ID الحقيقي من لوحة Google Analytics 4 (أُنشئ يدويًا من المستخدم) —
// ثابت واحد هنا بدل تكراره حرفيًا بأكثر من مكان جوا layout.tsx.
export const GA_MEASUREMENT_ID = "G-H89G3P8BY4";

// نسخة تصميم صور الكوبون المولّدة (opengraph-image + card-image). next/og
// بيرجّع Cache-Control: public, immutable, max-age=31536000 — فالمتصفحات
// وGoogle Images ومنصات السوشال بتحتفظ بالصورة سنة كاملة حسب الرابط.
// أي تغيير بتصميم الصور لازم يزيد هالرقم: الرابط بيتغيّر (?v=N) فتنطلب
// الصورة الجديدة كرابط جديد، بدل ما تضل النسخة القديمة عالقة بالكاش.
export const COUPON_IMAGE_VERSION = 3;

type Locale = "ar" | "en";

// ------------------------------------------------------------
// تنظيف نص حر جاي من قاعدة البيانات (اسم متجر، عنوان كوبون...) قبل
// حقنه بـ title/breadcrumb/JSON-LD — بعض الصفوف فيها مسافات زايدة
// بأول/آخر النص أو مسافات مزدوجة بالنص (إدخال يدوي أو نموذج توليد
// قديم بدون trim، راجع validations.ts). ما بيغيّر أي شي بقاعدة
// البيانات نفسها، بس بيمنع النص الخام يطلع مكسور بـ <title>/JSON-LD
// (اللي ما بتنطبق عليها قواعد HTML whitespace collapsing زي العرض
// العادي بالصفحة).
// ------------------------------------------------------------
function clean(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

// Bing Webmaster Tools flags store/coupon meta descriptions under ~120 chars
// as "too short". Pad short Arabic snippets with a neutral usage line (no new
// claims, no code — the code stays dynamic in the prefix) and cut at a word.
const SHORT_DESC_MIN = 120;
const DESC_MAX = 155;
const DESC_TAIL = "تحقق من الشروط وطريقة الاستخدام على كوبون نور قبل إتمام الطلب.";
function padArabicDescription(text: string): string {
  const base = clean(text);
  if (!base || base.length >= SHORT_DESC_MIN) return base;
  const joined = `${/[.!؟?،:؛]$/.test(base) ? base : `${base}.`} ${DESC_TAIL}`;
  if (joined.length <= DESC_MAX) return joined;
  const cut = joined.slice(0, DESC_MAX);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), base.length)).trim();
}

// ------------------------------------------------------------
// السنة الحالية — مصدر واحد فقط، تُقرأ وقت توليد الـ metadata (مو
// وقت build)، فتنتقل تلقائيًا 2026→2027→... بدون أي تعديل يدوي
// بالكود. لا تكتب سنة ثابتة بأي مكان تاني، استخدم هالدالة دايمًا.
// ------------------------------------------------------------
function getCurrentYear(): number {
  // Saudi time, so titles switch at midnight Riyadh on 1 Jan (server runs in UTC).
  return Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Riyadh", year: "numeric" }).format(new Date()));
}

// Keep explicit SEO titles evergreen without changing historical article titles,
// coupon codes, URLs or saved database content. Only a standalone 20xx year
// in store/coupon metadata titles is replaced at render time.
export function currentYearSeoTitle(title: string): string {
  return clean(title).replace(/(?<![\p{L}\p{N}])20\d{2}(?![\p{L}\p{N}])/gu, String(getCurrentYear()));
}

// ------------------------------------------------------------
// استخراج "عرض حقيقي ومفيد" من discountLabel الحر (نص يدخله الأدمن،
// راجع CouponForm) — نص عام زي "كوبون فعال"/"فعال" مو مفيد بعنوان
// SEO (ما بيضيف معلومة، وبيكرر نفسه بمئات الكوبونات فيصير تكرار
// عناوين بدل ما يقلله). نطلع بس لو فيه نسبة٪ أو مبلغ أو "شحن مجاني"
// فعلي بالنص — غير هيك بنرجع null وما ننحط أي segment زيادة بالعنوان.
// ------------------------------------------------------------
function extractRealOffer(discountLabel: string): string | null {
  const label = clean(discountLabel);
  const percentMatch = label.match(/(\d+)\s*%/);
  if (percentMatch) return `خصم ${percentMatch[1]}%`;
  const amountMatch = label.match(/(\d+)\s*(ريال|ر\.س|SAR|\$|دولار)/i);
  if (amountMatch) return `خصم ${amountMatch[1]} ${amountMatch[2]}`;
  if (/شحن/.test(label) && /مجان/.test(label)) return "شحن مجاني";
  return null;
}

// ------------------------------------------------------------
// القوالب الموحّدة لعناوين صفحة المتجر/الكوبون — نقطة واحدة فقط
// لمنطق "كود خصم" + السنة الديناميكية + إظهار الكود، بدل ما يتكرر
// بأكثر من مكان.
//
// صفحة المتجر مقصود تكون عنوانها ثابت نسبيًا (اسم المتجر + السنة فقط)
// وما يتغيّر مجرد ما يتغيّر/ينتهي كود كوبون معيّن — الكود مكانه الطبيعي
// بصفحة الكوبون المخصصة له، مو صفحة المتجر العامة.
// ------------------------------------------------------------
// ------------------------------------------------------------
// "الاسم التجاري" للمتجر كما يبحث عنه الناس فعليًا — بعض أسماء المتاجر
// بقاعدة البيانات تبدأ بكلمة وصفية عامة ("تطبيق المطار"، "شركة التداوي
// الفريد"، "متجر دارنا")، فتنقحم بين "كود خصم" والاسم ويصير العنوان/H1
// ما يطابق عبارة البحث الحقيقية ("كود خصم المطار") كسلسلة متصلة (راجع
// SEMrush On-Page SEO Checker). نشيل كلمة وحدة بس من البداية ومن هالقائمة
// المحصورة فقط — أي كلمة تانية ("مجموعة طبيب"، "عطور فيصل الدايل") جزء
// من العلامة نفسها وتضل كما هي. store.name نفسه ما بيتغيّر (يضل ظاهر
// بالـ breadcrumb والشعار وJSON-LD).
// ------------------------------------------------------------
const GENERIC_STORE_PREFIX = /^(?:تطبيق|شركة|متجر)\s+/;
// "ماكس | Max" → "ماكس Max": الـ "|" جوا اسم المتجر كان يطلع بالعنوان كفاصل
// إضافي ("كود خصم ماكس | Max QY7 2026 | كوبون نور") فيقسم اسم العلامة.
const unpipe = (v: string) => v.replace(/\s*[|｜]\s*/g, " ").trim();
export function storeBrandName(storeName: string): string {
  const name = unpipe(clean(storeName));
  return name.replace(GENERIC_STORE_PREFIX, "") || name;
}

// صفحة المتجر تستهدف نية أوسع من صفحة الكوبون الفردية لتقليل
// التنافس الداخلي على نفس عبارة "كود خصم <المتجر>".
// تجربة محدودة لاسترجاع نية البحث "كود خصم" لمتجرين فقط، دون تغيير باقي صفحات المتاجر.
const CODE_INTENT_PILOT_BRANDS: Record<string, string> = {
  "blu-store": "بلو ستور",
  oxygen: "اوكسجين",
};

// تجربة محدودة قابلة للقياس: صفحة المتجر تجمع أكواد الخصم، بينما
// صفحة الكوبون تعرض رمزًا واحدًا. لا نعمم الصيغة قبل مقارنة GSC.
const COLLECTION_INTENT_PILOT_SLUGS = new Set(["uniformplues", "osma"]);

export function storeCodePhrase(storeName: string, storeSlug?: string): string {
  if (storeSlug && COLLECTION_INTENT_PILOT_SLUGS.has(storeSlug)) {
    return `أكواد خصم ${storeBrandName(storeName)}`;
  }
  const pilotBrand = storeSlug ? CODE_INTENT_PILOT_BRANDS[storeSlug] : undefined;
  return pilotBrand ? `كود خصم ${pilotBrand}` : `كود خصم ${storeBrandName(storeName)}`;
}

// لعرض H1: نية المتجر العامة + الاسم الكامل عند الحاجة.
export function storeHeading(storeName: string, _storeSlug?: string): { phrase: string; fullName: string | null } {
  const full = clean(storeName);
  const brand = storeBrandName(full);
  // fullName فقط لما انشال بادئة عامة ("متجر …")، مو لمجرد إزالة "|".
  return { phrase: `كود خصم ${brand}`, fullName: brand !== unpipe(full) ? full : null };
}

// Owner decision (Nov 2026): store page covers BOTH searches — the Google
// title leads with "كود خصم <المتجر> <الكود الرئيسي>" and also says "كوبونات";
// the on-page H1 is "كود خصم <المتجر>" (storeHeading, owner decision 6 Nov).
function titleBrand(storeName: string, storeSlug?: string): string {
  return (storeSlug && CODE_INTENT_PILOT_BRANDS[storeSlug]) || storeBrandName(storeName);
}

export function generateStoreTitle(storeName: string, storeSlug?: string, mainCode?: string | null): string {
  const brand = titleBrand(storeName, storeSlug);
  const code = mainCode ? clean(mainCode) : "";
  const year = getCurrentYear();
  const lead = `كود خصم ${brand}${code ? ` ${code}` : ""}`;
  const candidates = [
    `${lead} ${year} | كوبونات ${brand} الفعّالة - ${SITE_NAME.ar}`,
    `${lead} ${year} | كوبونات فعّالة - ${SITE_NAME.ar}`,
    `${lead} ${year} | ${SITE_NAME.ar}`,
  ];
  // Avoid overlong titles for long brand names without losing brand or code.
  return candidates.find((t) => t.length <= 70) ?? `${lead} | ${SITE_NAME.ar}`;
}

// صفحة الكوبون مخصصة لكود واحد بعينه، فتعرضه لو صالح/نشط. لو مافي كود
// صالح (منتهي أو مو موجود)، ما نخترع كود — نستخدم أقرب عنوان صحيح
// بالاعتماد على بيانات الصفحة الحقيقية المتبقية (discountLabel لو فيه
// عرض حقيقي مفيد، وإلا نفس شكل عنوان المتجر بدون كود).
export function generateCouponTitle(storeName: string, couponCode: string | null, discountLabel?: string | null): string {
  const name = storeBrandName(storeName);
  const year = getCurrentYear();
  const code = couponCode ? clean(couponCode) : null;
  const offer = discountLabel ? extractRealOffer(discountLabel) : null;

  if (code) {
    const lead = `كود خصم ${name} ${code} لعام ${year}`;
    return offer
      ? `${lead} | ${offer} - ${SITE_NAME.ar}`
      : `${lead} | تفاصيل الخصم - ${SITE_NAME.ar}`;
  }
  return offer
    ? `عرض ${name} | ${offer} | ${year} | ${SITE_NAME.ar}`
    : `عروض ${name} ${year} | تفاصيل العرض - ${SITE_NAME.ar}`;
}

// ------------------------------------------------------------
// دوال توليد العنوان/الوصف الافتراضي لكل نوع محتوى
// تُستخدم فقط لو الحقل اليدوي بقاعدة البيانات فاضي
// ------------------------------------------------------------
function defaultStoreTitle(store: Store, locale: Locale, mainCode?: string | null) {
  const name = clean(store.name);
  if (locale === "ar") return generateStoreTitle(name, store.slug, mainCode);
  // النسخة الإنجليزية غير مفعّلة فعليًا بالموقع بعد (راجع ملاحظة hreflang
  // بأعلى الملف) — قالبها القديم يضل كما هو، خارج نطاق هالتعديل.
  return `${name} Coupons & Promo Codes ${getCurrentYear()} | ${SITE_NAME.en}`;
}
function defaultStoreDescription(store: Store, locale: Locale, mainCode?: string | null) {
  const desc = clean(locale === "ar" ? store.descriptionAr : store.description);
  if (locale !== "ar") return desc.slice(0, 155);
  // Both search terms + the main code up front, then the store's own text.
  const code = mainCode ? ` ${clean(mainCode)}` : "";
  const phrase = `كود خصم وكوبون ${storeBrandName(store.name)}${code}`;
  return clean(`${phrase}: ${desc}`).slice(0, 155);
}

function couponTitleFromParts(title: string, storeName: string, locale: Locale) {
  const cleanTitle = clean(title);
  const cleanStoreName = clean(storeName);
  return locale === "ar"
    ? `${cleanTitle} — ${cleanStoreName} | ${SITE_NAME.ar}`
    : `${cleanTitle} — ${cleanStoreName} | ${SITE_NAME.en}`;
}
type CouponTitlePeer = Pick<Coupon, "slug" | "code" | "expiresAt">;

function defaultCouponTitle(coupon: Coupon, store: Store, locale: Locale, peers: CouponTitlePeer[] = []) {
  if (locale !== "ar") {
    // نفس ملاحظة defaultStoreTitle — الإنجليزية غير مفعّلة فعليًا، تبقى كما كانت.
    return couponTitleFromParts(coupon.title, store.name, locale);
  }
  const validCode = coupon.type === "CODE" && coupon.isPublished && coupon.code && !isExpired(coupon.expiresAt) ? coupon.code : null;
  // Two published offers can share a code but have different editorial titles.
  // Preserve that existing distinction instead of generating identical snippets.
  // Peers are limited to published, indexable CODE coupons by the caller.
  if (validCode && clean(coupon.titleAr) && peers.some((peer) =>
    peer.slug !== coupon.slug && peer.code?.trim() === validCode.trim() && !isExpired(peer.expiresAt)
  )) {
    return `${clean(coupon.titleAr)} | ${clean(validCode)} | ${SITE_NAME.ar}`;
  }
  const generated = generateCouponTitle(store.name, validCode, coupon.discountLabel);
  // Keep long generated titles readable; explicit editorial SEO titles win below.
  return generated.length > 70 && validCode
    ? `كود خصم ${storeBrandName(store.name)} ${clean(validCode)} ${getCurrentYear()} | ${SITE_NAME.ar}`
    : generated;
}
// وصف صفحة الكوبون لازم يختلف عن وصف صفحة متجره حتى لو الأدمن كتب نفس
// الفقرة الحرة بالحقلين (بيصير غالبًا بمتجر عنده كوبون واحد بس، زي
// "المطار" — راجع Site Audit: "2 pages have duplicate meta descriptions").
// بدل الاعتماد الكامل على النص الحر، نبدأ الوصف ببادئة مبنية من حقول
// حقيقية مختلفة تمامًا عن أي نص بصفحة المتجر (الكود/نسبة الخصم + اسم
// المتجر) — هذا يضمن عدم التطابق مستقبلاً لأي متجر/كوبون جديد بدون
// اختلاق أي معلومة غير موجودة أصلًا بقاعدة البيانات.
function defaultCouponDescription(coupon: Coupon, store: Store, locale: Locale) {
  const desc = clean(locale === "ar" ? coupon.descriptionAr : coupon.description);
  if (locale !== "ar") return desc.slice(0, 155);

  const name = storeBrandName(store.name);
  const validCode = coupon.type === "CODE" && coupon.isPublished && coupon.code && !isExpired(coupon.expiresAt) ? clean(coupon.code) : null;
  const offer = extractRealOffer(coupon.discountLabel);
  // مع كود صالح: تبدأ بالعبارة المستهدفة "كود خصم <الاسم>" حرفيًا متبوعة
  // بالكود نفسه — فتضل مختلفة عن وصف المتجر (نفس البادئة بس بدون كود).
  // بدون كود صالح ما نقول "كود خصم" — ما فيه كود فعلي نعرضه.
  const prefix = validCode
    ? (offer ? `كود خصم ${name} ${validCode} — ${offer}: ` : `كود خصم ${name} ${validCode}: `)
    : (offer ? `${offer} من ${name}: ` : `عرض من ${name}: `);
  // الوصف الحر فيه أصلًا العبارة + الكود نفسه ← البادئة بتصير تكرار حرفي،
  // والكود لحاله كافي يميّزه عن وصف المتجر.
  if (validCode && desc.includes(`كود خصم ${name}`) && desc.includes(validCode)) return desc.slice(0, 155);

  return clean(`${prefix}${desc}`).slice(0, 155);
}

// ------------------------------------------------------------
// توليد اقتراحات SEO بنفس نمط الافتراضي أعلاه، لاستخدامها من فورم
// لوحة التحكم (زر "توليد تلقائي") قبل الحفظ الفعلي — بخلاف الدوال
// أعلاه اللي تُستخدم وقت العرض فقط لو الحقول اليدوية فاضية بقاعدة
// البيانات. القيم هون مقصوصة لحدود الـ schema (70/160 حرف).
// ------------------------------------------------------------
export function couponSeoSuggestions(input: {
  titleAr: string;
  descriptionAr: string;
  storeName: string;
  type?: "CODE" | "DEAL" | "CASHBACK";
  code?: string | null;
  discountLabel?: string | null;
  title?: string;
  description?: string;
}): { seoTitleAr: string; seoDescriptionAr: string; seoTitle: string; seoDescription: string } {
  const code = input.type === "CODE" ? clean(input.code || "") : "";
  const preferred = generateCouponTitle(input.storeName, code || null, input.discountLabel);
  const short = code
    ? `كود خصم ${storeBrandName(input.storeName)} ${code} ${getCurrentYear()} | ${SITE_NAME.ar}`
    : `عرض ${storeBrandName(input.storeName)} ${getCurrentYear()} | ${SITE_NAME.ar}`;
  return {
    seoTitleAr: (preferred.length <= 70 ? preferred : short).slice(0, 70),
    seoDescriptionAr: input.descriptionAr.slice(0, 160),
    seoTitle: input.title ? couponTitleFromParts(input.title, input.storeName, "en").slice(0, 70) : "",
    seoDescription: input.description ? input.description.slice(0, 160) : "",
  };
}

function defaultCategoryTitle(category: Category, locale: Locale) {
  const name = clean(locale === "ar" ? category.nameAr : category.name);
  return locale === "ar"
    ? `كوبونات وخصومات ${name} | ${SITE_NAME.ar}`
    : `Best ${name} Coupons & Deals | ${SITE_NAME.en}`;
}
function defaultCategoryDescription(category: Category, locale: Locale) {
  const desc = locale === "ar" ? category.descriptionAr : category.description;
  return clean(desc).slice(0, 155);
}

// Shorter SEO titles for guides flagged by SEO audits. Explicit seoTitleAr values
// always take precedence; article H1 and editorial titles stay unchanged.
const AUDIT_GUIDE_TITLES: Record<string, string> = {
  "faisalaldayel-guide-2026": "دليل عطور فيصل الدايل 2026: التشكيلات والفروع | كوبون نور",
  "uniformplues-guide-2026": "دليل يونيفورم بلس 2026: الزي الطبي والشحن | كوبون نور",
  "temu-guide-2026": "دليل تيمو Temu 2026: الطلب والإرجاع | كوبون نور",
  "saudi-national-day-offers-2026": "عروض اليوم الوطني السعودي 96 لعام 2026 | كوبون نور",
  "iherb-guide-2026": "دليل iHerb 2026: الأقسام والشحن والاسترجاع | كوبون نور",
};

function defaultArticleTitle(article: Article, locale: Locale) {
  if (locale === "ar" && AUDIT_GUIDE_TITLES[article.slug]) return AUDIT_GUIDE_TITLES[article.slug];
  const title = clean(locale === "ar" ? article.titleAr : article.title);
  return `${title} | ${locale === "ar" ? SITE_NAME.ar : SITE_NAME.en}`;
}
function defaultArticleDescription(article: Article, locale: Locale) {
  const desc = locale === "ar" ? article.excerptAr : article.excerpt;
  return clean(desc).slice(0, 155);
}

// ------------------------------------------------------------
// بناء كائن Metadata كامل (يُستخدم مباشرة كـ return من generateMetadata)
// ------------------------------------------------------------
interface BuildMetaOptions {
  title: string;
  description: string;
  path: string | null;  // null for private/error pages without a canonical
  canonicalUrl?: string | null;
  locale: Locale;
  ogImage?: string | null;
  noindex?: boolean;
  type?: "website" | "article";
}

export function buildMetadata({
  title, description, path, canonicalUrl, locale, ogImage, noindex, type = "website",
}: BuildMetaOptions): Metadata {
  const canonical = path === null ? null : canonicalUrlFor(path, canonicalUrl);
  // A page-level openGraph object replaces the root one, so pages without their
  // own image lost og:image/twitter:image entirely. Fall back to the site's
  // default OG image (src/app/opengraph-image.tsx). Pages that pass ogImage
  // (stores, coupon hubs, articles) are unchanged.
  ogImage = ogImage || `${SITE_URL}/opengraph-image`;

  return {
    title,
    description,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical,
      // ملاحظة: ما فيه نسخة إنجليزية فعلية بعد (لا يوجد /en بالموقع).
      // إضافة hreflang="en" هون كانت بتأشر لروابط 404 على كل صفحة —
      // نعيدها فقط لما نبني نسخة /en حقيقية.
    },
    robots: noindex
      ? { index: false, follow: true }
      : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
    openGraph: {
      title,
      description,
      url: canonical ?? undefined,
      siteName: locale === "ar" ? SITE_NAME.ar : SITE_NAME.en,
      images: ogImage ? [{ url: ogImage }] : undefined,
      locale: locale === "ar" ? "ar_AR" : "en_US",
      type,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

// ------------------------------------------------------------
// Metadata جاهزة لكل نوع محتوى — تُستدعى مباشرة من page.tsx
// ------------------------------------------------------------
// ------------------------------------------------------------
// تجربة «عنوان بلا كود» (قرار المالك 23 ديسمبر 2026): عنوان ووصف جوجل لهذه
// المتاجر لا يذكران الكود، فلا يبقى كود قديم بنتائج البحث بعد تغييره. الكود
// نفسه ظاهر بالصفحة والصورة كالعادة. تُقارن بـ GSC بعد 4 أسابيع (20 يناير 2027):
// إما تُعمَّم أو تُحذف هالقائمة. القيمة = منتجات المتجر المذكورة بوصفه أصلًا.
// ------------------------------------------------------------
const CODE_FREE_TITLE_TRIAL: Record<string, string> = {
  "reef-perfumes": "العطور الرجالية والنسائية ومنتجات التجميل والهدايا",
  "mfarsh-alsultan": "مفارش السرير واللحف والبطانيات والمخدات والمراتب",
  "inner-caresa": "منتجات الألياف والمكملات الغذائية",
  asnasstore: "الأجهزة المنزلية وأجهزة التجميل والإلكترونيات والعطور",
  osma: "العطور الرجالية والنسائية ومعطرات الجسم",
};

function codeFreeTrialMeta(store: Pick<Store, "name" | "slug">, hasLiveCode: boolean): { title: string; description: string } | null {
  const products = hasLiveCode ? CODE_FREE_TITLE_TRIAL[store.slug] : undefined;
  if (!products) return null;
  const brand = storeBrandName(store.name);
  return {
    title: `كود خصم ${brand}: الكود الحالي وطريقة استخدامه | ${SITE_NAME.ar}`,
    description: `كود خصم ${brand} الحالي على ${products}. انسخه من الصفحة واكتبه عند الدفع، وتأكد من ظهور الخصم قبل إتمام الطلب.`,
  };
}

export function storeMetadata(store: Store, locale: Locale, opts: { mainCode?: string | null } = {}): Metadata {
  const trial = locale === "ar" ? codeFreeTrialMeta(store, Boolean(opts.mainCode)) : null;
  const title = trial ? trial.title : locale === "ar"
    ? (() => {
        const manual = store.seoTitleAr ? currentYearSeoTitle(store.seoTitleAr) : "";
        // Normalize old generic "كود خصم" and plural "كوبونات" titles to the approved store intent,
        // while still allowing distinctive manually written titles in the admin panel.
        return !manual || /^(?:كود خصم|أكواد خصم|كوبونات)\s/.test(manual)
          ? defaultStoreTitle(store, locale, opts.mainCode)
          : manual;
      })()
    : (store.seoTitle ? clean(store.seoTitle) : defaultStoreTitle(store, locale));
  const description = trial ? trial.description : locale === "ar"
    ? padArabicDescription(store.seoDescriptionAr ? clean(store.seoDescriptionAr) : defaultStoreDescription(store, locale, opts.mainCode))
    : (store.seoDescription ? clean(store.seoDescription) : defaultStoreDescription(store, locale));
  return buildMetadata({
    title, description, path: `/store/${store.slug}`, canonicalUrl: store.canonicalUrl, locale,
    // Never fall back to the raw store logo (indexable Supabase URL): while a code's card image is
    // still being generated, Google Images would pick the logo for the page. Default site OG instead.
    ogImage: store.ogImage && !isStoreLogoImage(store.ogImage) ? store.ogImage : undefined,
    // المتجر المنشور يبقى قابلاً للفهرسة حتى لو لم يوجد كوبون نشط حاليًا.
    // عدم توفر الكوبون حالة مؤقتة، بينما صفحة المتجر أصل دائم.
    noindex: store.noindex || !store.isPublished,
  });
}

export function couponMetadata(coupon: Coupon, store: Store, locale: Locale, peers: CouponTitlePeer[] = []): Metadata {
  const trial = locale === "ar"
    ? codeFreeTrialMeta(store, coupon.type === "CODE" && coupon.isPublished && Boolean(coupon.code?.trim()) && !isExpired(coupon.expiresAt))
    : null;
  const title = trial ? trial.title : locale === "ar"
    ? (() => {
        const manual = coupon.seoTitleAr ? currentYearSeoTitle(coupon.seoTitleAr) : "";
        const hasCode = coupon.type === "CODE" && coupon.isPublished && Boolean(coupon.code?.trim()) && !isExpired(coupon.expiresAt);
        // Old "كوبون خصم" templates overlap with the store's new "كوبونات" intent.
        // Normalize only these generic legacy titles; preserve other custom copy.
        return !manual || (hasCode && /^كوبون خصم\s/.test(manual))
          ? defaultCouponTitle(coupon, store, locale, peers)
          : manual;
      })()
    : (coupon.seoTitle ? clean(coupon.seoTitle) : defaultCouponTitle(coupon, store, locale));
  const description = trial ? trial.description : locale === "ar"
    ? padArabicDescription((() => {
        const custom = coupon.seoDescriptionAr ? clean(coupon.seoDescriptionAr) : "";
        if (!custom) return defaultCouponDescription(coupon, store, locale);
        // Avoid near-identical store/coupon snippets when a custom coupon
        // description simply repeats the store's category overview.
        const storeOverview = clean(store.seoDescriptionAr || store.descriptionAr);
        if (storeOverview.length >= 35 && custom.includes(storeOverview)) {
          const code = coupon.isPublished && coupon.code && !isExpired(coupon.expiresAt)
            ? clean(coupon.code) : null;
          const lead = code
            ? `كود خصم ${storeBrandName(store.name)} ${code}: طريقة الاستخدام وشروط الكوبون.`
            : `عرض ${storeBrandName(store.name)}: تفاصيل العرض وشروط الاستفادة.`;
          return clean(`${lead} ${storeOverview}`).slice(0, 155);
        }
        return custom;
      })())
    : (coupon.seoDescription ? clean(coupon.seoDescription) : defaultCouponDescription(coupon, store, locale));
  return buildMetadata({
    title, description, path: `/store/${store.slug}/coupon/${coupon.slug}`, canonicalUrl: coupon.canonicalUrl, locale,
    // ogImage صريح هون — بالاعتماد على Next.js يلتقط تلقائيًا ملف
    // opengraph-image.tsx بنفس مسار الكوبون كان بيفشل بصمت: تمرير
    // `images: undefined` تحت (لما ogImage فاضي) كان يمنع الحقن
    // التلقائي بدل ما يخليه يشتغل، فتطلع صفحة الكوبون بلا og:image
    // نهائيًا — وجوجل كان يرجع لصورة الموقع العامة كبديل. تمرير الرابط
    // صراحة هون بيضمن كل كوبون إله og:image خاص فيه (1200×630، يحمل
    // كوده الفعلي)، والرابط نفسه فريد لكل كوبون (storeSlug+couponSlug
    // مع بعض) فما فيه تشارك صورة بين كوبونات مختلفة.
    ogImage: coupon.cardImageUrl || `/store/${store.slug}/coupon/${coupon.slug}/opengraph-image?v=${COUPON_IMAGE_VERSION}`,
    noindex: coupon.noindex || store.noindex || !coupon.isPublished || !store.isPublished || isExpired(coupon.expiresAt),
  });
}

export function categoryMetadata(category: Category, locale: Locale, isEmpty = false): Metadata {
  const title = locale === "ar"
    ? (category.seoTitleAr ? clean(category.seoTitleAr) : defaultCategoryTitle(category, locale))
    : (category.seoTitle ? clean(category.seoTitle) : defaultCategoryTitle(category, locale));
  const description = locale === "ar"
    ? (category.seoDescriptionAr ? clean(category.seoDescriptionAr) : defaultCategoryDescription(category, locale))
    : (category.seoDescription ? clean(category.seoDescription) : defaultCategoryDescription(category, locale));
  return buildMetadata({
    title, description, path: `/category/${category.slug}`, locale,
    // isEmpty: تصنيف بدون أي كوبون فعّال حاليًا (صفر) — محتوى رقيق فعلًا
    // بمعايير جوجل، فيصير noindex تلقائيًا
    noindex: category.noindex || !category.isPublished || isEmpty,
  });
}

/** An article whose cover is a store logo (the guides). That logo must not
 *  compete with the store page's coupon card in Google Images. */
export function isStoreLogoImage(url: string | null | undefined): boolean {
  return Boolean(url && /\/storage\/v1\/object\/public\/store-logos\/stores\//.test(url));
}
const SITE_OG_IMAGE = `${SITE_URL}/opengraph-image`;

export function articleMetadata(article: Article, locale: Locale): Metadata {
  const title = locale === "ar"
    ? (article.seoTitleAr ? clean(article.seoTitleAr) : defaultArticleTitle(article, locale))
    : (article.seoTitle ? clean(article.seoTitle) : defaultArticleTitle(article, locale));
  const description = locale === "ar"
    ? (article.seoDescriptionAr ? clean(article.seoDescriptionAr) : defaultArticleDescription(article, locale))
    : (article.seoDescription ? clean(article.seoDescription) : defaultArticleDescription(article, locale));
  return buildMetadata({
    title, description, path: `/blog/${article.slug}`, canonicalUrl: article.canonicalUrl, locale,
    ogImage: isStoreLogoImage(article.featuredImage) ? SITE_OG_IMAGE : article.featuredImage, type: "article",
    noindex: article.noindex || article.status !== "PUBLISHED",
  });
}

// ------------------------------------------------------------
// حالة انتهاء الصلاحية — كوبون منتهي يصير noindex تلقائيًا
// (قيمة حقيقية = مؤهل للفهرسة، راجع قسم 20 بالبرومبت)
// ------------------------------------------------------------
export function isExpired(expiresAt: Date | null): boolean {
  if (!expiresAt) return false;
  return new Date(expiresAt).getTime() < Date.now();
}

// ------------------------------------------------------------
// Structured Data (JSON-LD) builders
// ------------------------------------------------------------
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: clean(item.name),
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

// CollectionPage + ItemList — لصفحات القوائم (تصنيف/متاجر/كوبونات).
// itemUrls لازم تكون نفس الروابط الحقيقية المعروضة فعليًا بالصفحة (نفس
// الاستعلام المستخدم للعرض، بدون استعلام إضافي)، وبنفس الترتيب — عشان
// position بالـ ItemList يطابق الترتيب البصري الفعلي. لو ما فيه عناصر
// (صفحة فاضية) منرجع null بدل schema فاضي (نفس منطق faqJsonLd).
export function collectionPageJsonLd({
  name,
  description,
  url,
  itemUrls,
}: {
  name: string;
  description: string;
  url: string;
  itemUrls: string[];
}) {
  if (itemUrls.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: clean(name),
    description: clean(description),
    url,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: itemUrls.map((itemUrl, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: itemUrl,
      })),
    },
  };
}

// Offer schema لصفحة الكوبون — priceValidUntil مربوط بـ expiresAt الفعلي،
// availability يعكس حالة الانتهاء الحقيقية (Discontinued بدل ما يبقى InStock
// لكوبون منتهي). ما فيه price/priceCurrency لأنه مو منتج فعلي وما عنا سعر
// حقيقي بقاعدة البيانات — discountLabel نص عرض حر ("20%", "$10", شحن مجاني...)
// مش قيمة سعرية قابلة للتحويل بأمان.
export function offerJsonLd(coupon: Coupon, store: Store, urlOverride?: string, image?: string | null) {
  const url = urlOverride ?? canonicalUrlFor(`/store/${store.slug}/coupon/${coupon.slug}`, coupon.canonicalUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Offer",
    name: clean(coupon.titleAr),
    description: clean(coupon.descriptionAr),
    url,
    ...(image ? { image } : {}),
    // No `logo` here on purpose: a raw store-logo URL in structured data makes Google Images
    // pick the logo for this page instead of the coupon card (same rule as /images/logo noimageindex).
    seller: { "@type": "Organization", name: store.name, url: store.website },
    ...(coupon.expiresAt
      ? { priceValidUntil: new Date(coupon.expiresAt).toISOString().slice(0, 10) }
      : {}),
    availability: isExpired(coupon.expiresAt)
      ? "https://schema.org/Discontinued"
      : "https://schema.org/InStock",
  };
}

// logo: أيقونة الموقع الحقيقية الموجودة فعليًا (نفس علامة "%" الملاحية
// بالهيدر/الفوتر، مولّدة بـ src/app/icon.tsx) — مش OG image ومش صورة
// كوبون، وهي الأصل البصري الوحيد الموجود فعلًا بالمشروع لهذا الغرض.
// sameAs: اختياري، يمرّره الاستدعاء (من SiteSettings الحقيقية بقاعدة
// البيانات) — بيرجع مصفوفة فاضية لو ما في حسابات سوشال حقيقية مضبوطة،
// وبالتالي ما بنضيف مفتاح sameAs فاضي بالـ JSON-LD أصلًا (راجع أسفل).
export function organizationJsonLd(locale: Locale, sameAs?: string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: locale === "ar" ? SITE_NAME.ar : SITE_NAME.en,
    url: SITE_URL,
    logo: `${SITE_URL}/icon`,
    ...(sameAs && sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function websiteJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: locale === "ar" ? SITE_NAME.ar : SITE_NAME.en,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/coupons?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function articleJsonLd(article: Article, authorName: string, locale: Locale) {
  const url = canonicalUrlFor(`/blog/${article.slug}`, article.canonicalUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: clean(locale === "ar" ? article.titleAr : article.title),
    description: clean(locale === "ar" ? article.excerptAr : article.excerpt),
    image: isStoreLogoImage(article.featuredImage) ? SITE_OG_IMAGE : article.featuredImage,
    datePublished: article.publishedAt?.toISOString(),
    dateModified: (article.updatedAtContent || article.updatedAt).toISOString(),
    author: { "@type": "Person", name: authorName },
    // نفس Organization بالضبط (الاسم/الرابط/الشعار) المستخدمة عالميًا
    // بـ layout.tsx — إعادة استخدام مباشرة بدل تكرار الشكل يدويًا هون.
    publisher: organizationJsonLd(locale),
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  };
}

// HowTo schema — خطوات استخدام الكوبون الفعلية المعروضة أصلًا بالصفحة
// (قسم "طريقة استخدام الكوبون")، مو نص مُخترع. زي faqJsonLd، لو ما فيه
// خطوات منرجع null بدل schema فاضي.
export function howToJsonLd({ name, steps }: { name: string; steps: string[] }) {
  if (steps.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: clean(name),
    step: steps.map((text, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      text: clean(text),
    })),
  };
}

// FAQPage schema — يُستخدم فقط لو فيه محتوى FAQ فعلي (مو Schema Spam، حسب قسم 18)
/** The merchant itself (from its official site's policies) as an OnlineStore
 *  node. Return policy only when the store states a number of days. The
 *  store's FAQ is NOT here: it joins the page's single FAQPage (faqJsonLd). */
export function storeInfoJsonLd(store: Store, info: StoreInfo | null, pageUrl: string) {
  if (!info) return null;
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": `${pageUrl}#merchant`,
    name: clean(store.name),
    ...(store.website ? { url: store.website } : {}),
    // No `logo`: see Offer.seller above (keeps store logos out of Google Images).
    ...(store.descriptionAr ? { description: clean(store.descriptionAr) } : {}),
    ...(info.products ? { knowsAbout: clean(info.products) } : {}),
    ...(info.returnDays != null
      ? {
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy",
            applicableCountry: "SA",
            returnPolicyCategory: info.returnDays > 0
              ? "https://schema.org/MerchantReturnFiniteReturnWindow"
              : "https://schema.org/MerchantReturnNotPermitted",
            ...(info.returnDays > 0 ? { merchantReturnDays: info.returnDays } : {}),
          },
        }
      : {}),
    subjectOf: { "@type": "WebPage", "@id": `${pageUrl}#webpage`, url: pageUrl },
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  if (items.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

// ------------------------------------------------------------
// FAQ توليدية — مبنية على بيانات حقيقية (عدد الكوبونات الموثقة،
// نوعها، التصنيف، تاريخ آخر مراجعة) بدل سؤالين ثابتين بس يتبدل فيهم
// اسم المتجر. كل متجر بياخد أسئلة/أجوبة مختلفة فعليًا حسب وضعه.
// ------------------------------------------------------------

/** أول جملة من نص عربي طويل (حتى أول نقطة)، أو أول ~140 حرف لو ما
 *  فيه نقطة — تُستخدم لأخذ "مقتطف" بدل تكرار النص الكامل حرفيًا. */
function firstSentence(text: string, maxLen = 140): string {
  const trimmed = text.trim();
  const dotIndex = trimmed.indexOf(".");
  if (dotIndex > 10 && dotIndex < maxLen * 1.5) return trimmed.slice(0, dotIndex + 1);
  return trimmed.length > maxLen ? `${trimmed.slice(0, maxLen).trim()}…` : trimmed;
}

/** "تصنيف X" لتصنيف واحد (نفس الصياغة القديمة حرفيًا)، أو "تصنيفات X و Y" لأكثر. */
function categoriesLabel(categories: Category[]): string {
  const names = categories.map((c) => clean(c.nameAr));
  return names.length > 1 ? `تصنيفات ${names.join(" و")}` : `تصنيف ${names[0]}`;
}

// المتجر ممكن ينتمي لعدة تصنيفات: نص السؤال بيذكرها كلها، ووصف "التصنيف" المقتبس
// بيكون من التصنيف الأساسي (الأول). لو المتجر بلا تصنيف منشور نحذف الأسئلة
// المعتمدة على التصنيف بدل ما نكتب نصًا فارغًا.
export function buildStoreFaqItems(store: Store, categories: Category[], coupons: Coupon[]): { question: string; answer: string }[] {
  // تنظيف الاسم مرة وحدة هون — بيتكرر استخدامه بكل الأسئلة تحت
  store = { ...store, name: clean(store.name) };
  const primary = categories[0];
  const active = coupons.filter((c) => !isExpired(c.expiresAt));
  const totalCount = active.length;
  const verifiedCount = active.filter((c) => c.isVerified && c.manuallyVerifiedAt).length;
  const hasCode = active.some((c) => !!c.code);
  const hasNoCode = active.some((c) => !c.code);

  const items: { question: string; answer: string }[] = [];

  // س1: التحقق — الرقم الفعلي بيتغيّر حسب حالة المتجر، مو جملة ثابتة
  items.push({
    question: `هل جميع كوبونات ${store.name} تعمل؟`,
    answer:
      totalCount === 0
        ? `لا تتوفر كوبونات نشطة لمتجر ${store.name} حاليًا، لكن القائمة تُحدَّث باستمرار فتابعها من وقت لآخر.`
        : verifiedCount > 0
        ? `راجعنا ${verifiedCount} من أصل ${totalCount} كوبون${totalCount > 1 ? "ات" : ""} ${store.name} الحالية ووسمناها بـ«تم التحقق». مع ذلك قد تتغير صلاحية الكود، ${totalCount > 1 ? "فإذا واجهت مشكلة جرّب عرضًا آخر من نفس المتجر." : "فتأكد من تطبيق الخصم في سلة المتجر قبل إتمام الطلب."}`
        : `لم تخضع كوبونات ${store.name} الحالية (${totalCount}) للتحقق اليدوي بعد، لكننا نراجعها بانتظام. إذا لم يعمل الكود، ${totalCount > 1 ? "يمكنك تجربة عرض آخر من القائمة." : "تحقق من شروط العرض لدى المتجر قبل إتمام الطلب."}`,
  });

  // س2: طريقة الاستخدام — تتغيّر حسب وجود أكواد فعلية أو عروض بدون كود
  items.push({
    question:
      hasCode && !hasNoCode
        ? `كيف أستخدم كود خصم ${store.name}؟`
        : !hasCode && hasNoCode
        ? `كيف أحصل على عروض ${store.name} بدون كود؟`
        : `كيف أستخدم كوبونات ${store.name}؟`,
    answer:
      hasCode && !hasNoCode
        ? "انسخ الكود من البطاقة، ثم اضغط «اذهب للمتجر» وأدخله في خانة كود الخصم عند إتمام الطلب."
        : !hasCode && hasNoCode
        ? `بعض عروض ${store.name} لا تحتاج كودًا — فقط اضغط «اذهب للمتجر» من البطاقة وسيُطبَّق الخصم تلقائيًا عند الدخول من الرابط.`
        : `يختلف الأمر من عرض لآخر: لو ظهر كود على البطاقة انسخه وأدخله عند الدفع، ولو كانت بدون كود فالخصم يُطبَّق تلقائيًا بمجرد الانتقال إلى ${store.name}.`,
  });

  // س3: سياق التصنيف — مبني على تصنيف المتجر الفعلي ووصفه (مش موجود بأي
  // مكان تاني بصفحة المتجر، فما فيه تكرار لنفس نص "عن المتجر")
  const sampleCoupon = active.find((c) => c.isVerified && c.manuallyVerifiedAt) || active.find((c) => c.isFeatured) || active[0];
  if (primary) {
    items.push({
      question: `لماذا أتسوق من ${store.name} ضمن ${categoriesLabel(categories)}؟`,
      answer: `${store.name} من متاجر ${categoriesLabel(categories)} على ${SITE_NAME.ar}. ${firstSentence(primary.descriptionAr)}${
        sampleCoupon ? ` من العروض الحالية من ${store.name}: ${sampleCoupon.discountLabel}.` : ""
      }`,
    });
  }

  // س4: لا نسمّي تاريخ إدخال/تحديث البيانات «تحققًا يدويًا» إلا للكوبونات الموثقة.
  const lastVerifiedAt = active.filter((c) => c.isVerified && c.manuallyVerifiedAt).reduce<Date | null>((latest, c) => {
    if (!c.manuallyVerifiedAt) return latest;
    return !latest || c.manuallyVerifiedAt > latest ? c.manuallyVerifiedAt : latest;
  }, null);
  const lastUpdatedAt = active.reduce<Date | null>((latest, c) =>
    !latest || c.updatedAt > latest ? c.updatedAt : latest, null);
  items.push({
    question: `متى آخر تحديث لكوبونات ${store.name}؟`,
    answer: lastVerifiedAt
      ? `آخر تحقق مسجل للكوبونات الموثقة من ${store.name} بتاريخ ${formatDate(lastVerifiedAt, "ar")}. لا يعني هذا أن كل الكوبونات الحالية قد اختُبرت.`
      : lastUpdatedAt
        ? `آخر تحديث مسجل لبيانات كوبونات ${store.name} بتاريخ ${formatDate(lastUpdatedAt, "ar")}. هذا التاريخ لا يعني أنه تم اختبار صلاحية الأكواد يدويًا.`
        : `لا توجد كوبونات نشطة لمتجر ${store.name} حاليًا.`,
  });

  return items;
}

// FAQ توليدية لصفحة التصنيف — مبنية على عدد الكوبونات/المتاجر الحقيقي
// (استعلامات count منفصلة على مستوى التصنيف كامل، مو طول المصفوفة
// المعروضة المحدودة بـ take:12/take:8) فبتختلف فعليًا من تصنيف لآخر.
export function buildCategoryFaqItems(
  category: Category,
  couponCount: number,
  storeCount: number
): { question: string; answer: string }[] {
  const items: { question: string; answer: string }[] = [];

  items.push({
    question: `كم عدد كوبونات ${category.nameAr} المتاحة حاليًا؟`,
    answer:
      couponCount === 0
        ? `لا تتوفر كوبونات منشورة ضمن تصنيف ${category.nameAr} حاليًا، لكن القائمة تُحدَّث باستمرار فتابعها من وقت لآخر.`
        : `يضم تصنيف ${category.nameAr} حاليًا ${couponCount} كوبون${couponCount > 1 ? "ات" : ""} خصم منشورة على ${SITE_NAME.ar}.`,
  });

  items.push({
    question: `كم عدد المتاجر المتوفرة ضمن تصنيف ${category.nameAr}؟`,
    answer:
      storeCount === 0
        ? `لا توجد متاجر منشورة ضمن تصنيف ${category.nameAr} حاليًا.`
        : `يضم تصنيف ${category.nameAr} حاليًا ${storeCount} متجر${storeCount > 1 ? "ًا" : ""} على ${SITE_NAME.ar}.`,
  });

  items.push({
    question: `هل الكوبونات في تصنيف ${category.nameAr} محدثة؟`,
    answer: `نعم، نراجع كوبونات تصنيف ${category.nameAr} بانتظام ونزيل أي كود منتهي الصلاحية أو غير فعّال من القائمة.`,
  });

  return items;
}

export function buildCouponFaqItems(coupon: Coupon, store: Store, categories: Category[]): { question: string; answer: string }[] {
  // تنظيف مرة وحدة هون — بيتكرر استخدامها بكل الأسئلة تحت
  coupon = { ...coupon, titleAr: clean(coupon.titleAr) };
  store = { ...store, name: clean(store.name) };
  const items: { question: string; answer: string }[] = [];

  // س1: علامة التحقق تسجل مراجعة سابقة، وليست ضمانًا لحظيًا بأن الكود يعمل.
  items.push({
    question: `هل ${coupon.titleAr} يعمل الآن؟`,
    answer: isExpired(coupon.expiresAt)
      ? "انتهت صلاحية العرض بحسب تاريخ الانتهاء المسجل، فراجع العروض الأحدث قبل الشراء."
      : coupon.isVerified && coupon.manuallyVerifiedAt
        ? "تم اعتماد التحقق من هذا الكوبون بعد اختبار فردي مسجّل، لكنه لا يضمن قبوله في كل طلب. تأكد من ظهور الخصم في السلة قبل الدفع."
        : coupon.isVerified
          ? "للكوبون علامة توثيق سابقة لكن لم يُسجل اختبار فردي موثق بالتاريخ الجديد بعد. تأكد من تطبيق الخصم في السلة قبل الدفع."
          : "هذا الكوبون لا يحمل علامة «تم التحقق» حاليًا. تحقق من تطبيق الرمز وشروط العرض في المتجر قبل إتمام الطلب.",
  });

  // س2: طريقة الاستخدام — كود أو بدون كود، لنفس الكوبون تحديدًا
  items.push({
    question: coupon.code ? `كيف أستخدم كود ${store.name}؟` : `كيف أحصل على هذا العرض من ${store.name}؟`,
    answer: coupon.code
      ? "الكود ظاهر مباشرة أعلى الصفحة، اضغط «نسخ» لنسخه ثم اضغط «اذهب للمتجر» للانتقال إلى الموقع وإدخاله عند إتمام الطلب."
      : "اضغط زر الحصول على العرض للانتقال مباشرة إلى صفحة العرض على موقع المتجر — لا حاجة لأي كود.",
  });

  // س3: تاريخ الانتهاء — تاريخ فعلي لهذا الكوبون تحديدًا لو موجود
  items.push({
    question: "متى ينتهي هذا العرض؟",
    answer: coupon.expiresAt
      ? `هذا العرض من ${store.name} صالح حتى ${formatDate(coupon.expiresAt, "ar")}. بعد هذا التاريخ قد يتوقف الكود عن العمل، فيُفضّل استخدامه قبل ذلك.`
      : `لا يتوفر في كوبون نور تاريخ انتهاء محدد لهذا العرض من ${store.name}. قد تتغير صلاحيته أو شروطه، فتحقق من الخصم قبل الدفع.`,
  });

  // س4: سياق التصنيف — يربط الكوبون بباقي متاجر نفس التصنيف
  if (categories.length > 0) {
    const names = categories.map((c) => clean(c.nameAr));
    items.push({
      question: `هل يوجد عروض مشابهة ضمن ${categoriesLabel(categories)}؟`,
      answer:
        names.length > 1
          ? `نعم، ${store.name} أحد متاجر ${categoriesLabel(categories)} على ${SITE_NAME.ar}، ويمكنك تصفح بقية متاجر هذه التصنيفات ومقارنة عروضها من صفحات "${names.join('" و"')}".`
          : `نعم، ${store.name} أحد متاجر تصنيف ${names[0]} على ${SITE_NAME.ar}، ويمكنك تصفح بقية متاجر هذا التصنيف ومقارنة عروضها من صفحة "${names[0]}".`,
    });
  }

  return items;
}
