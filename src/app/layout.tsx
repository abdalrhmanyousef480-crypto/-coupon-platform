import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, IBM_Plex_Mono, Tajawal, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { buildMetadata, websiteJsonLd, organizationJsonLd, GA_MEASUREMENT_ID } from "@/lib/seo";
import { getSiteSettings } from "@/lib/site-settings";
import { Toaster } from "sonner";
import { AnalyticsGuard } from "@/components/AnalyticsGuard";
import { NavProgress } from "@/components/public/NavProgress";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

// adjustFontFallback: false — تعطيل خط next/font المحلي التلقائي (Arial على ويندوز).
// هالخط الاحتياطي ما بيقيّد unicode-range، فبيلتقط النص العربي قبل ما يوصل
// لـ Tajawal بسلسلة fontFamily (راجع tailwind.config.ts)، وArial بيرسم
// العربي متلاصق/مضغوط مقارنة بـ Tajawal — هذا سبب التصاق النص بعناوين
// الأقسام وأسئلة FAQ على أجهزة فيها Arial (ويندوز)، بينما الجوال ما فيه
// Arial فيرجع صح لـ Tajawal تلقائيًا.
// preload: false على jakarta/inter/mono — الموقع عربي بالكامل (ما فيه
// نسخة /en فعلية، راجع CLAUDE.md)، فهاي الخطوط اللاتينية-فقط (unicode-range
// ما بيغطي عربي) نادرًا ما تُستخدم فعليًا لرسم أي حرف مرئي بالصفحة، لكن
// preload الافتراضي (true) كان يجبر المتصفح يحمّلها eagerly كـ high-priority
// requests تتنافس على الباندويدث مع Tajawal (الخط الفعلي المستخدم لرسم
// العنوان H1 نفسه = عنصر LCP بكل صفحات الموقع) — قياس Lighthouse فعلي
// أظهر render-blocking chain بـ7 ملفات woff2 preloaded تأخّر LCP ~800-1160ms
// على الرئيسية/المتجر/الكوبون. الخطوط لسا موجودة ومتاحة لو احتاجتها كلمة
// لاتينية وسط نص عربي (اسم متجر مختلط مثلاً) — بس تتحمّل lazily بدل ما
// تُعطى أولوية preload على حساب الخط الحرج فعليًا.
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", weight: ["500", "600", "700", "800"], adjustFontFallback: false, preload: false });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", weight: ["400", "500", "600", "700"], adjustFontFallback: false, preload: false });
const mono = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["600", "700"], preload: false });
const tajawal = Tajawal({ subsets: ["arabic"], variable: "--font-tajawal", weight: ["400", "500", "700", "800"] });
// خط مخصص لعرض أكواد الكوبونات فقط — هوية بصرية مختلفة عن أي خط تاني
// بالموقع (راجع CouponCard.tsx)، Premium ومقروء بوضوح كـ "كود".
const codeFont = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code", weight: ["700"] });

export const metadata: Metadata = buildMetadata({
  title: "كوبون نور — وفر أكثر مع أكواد الخصم",
  description: "اكتشف أكواد خصم وكوبونات وعروض متاجر متنوعة على كوبون نور. تصفح المتاجر، وقارن العروض المتاحة، واطّلع على تفاصيل استخدام كل كوبون وشروطه قبل إتمام الطلب.",
  path: "/",
  locale: "ar",
});

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // نفس getSiteSettings() اللي بيستدعيها SiteFooter أصلًا بكل صفحة —
  // مكاش بـ React cache()، فما فيه استعلام DB إضافي فعليًا لنفس الطلب.
  // sameAs بيتبنى بس من الحسابات المضبوطة فعليًا (مش null/فاضية).
  const settings = await getSiteSettings();
  const sameAs = [
    settings?.facebookUrl,
    settings?.instagramUrl,
    settings?.twitterUrl,
    settings?.tiktokUrl,
    settings?.snapchatUrl,
  ].filter((url): url is string => !!url?.trim());

  const jsonLd = [websiteJsonLd("ar"), organizationJsonLd("ar", sameAs)];
  return (
    // suppressHydrationWarning: THEME_INIT_SCRIPT may add `dark` to <html> before React loads.
    <html lang="ar" dir="rtl" suppressHydrationWarning className={`${jakarta.variable} ${inter.variable} ${mono.variable} ${tajawal.variable} ${codeFont.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <link rel="alternate" type="application/atom+xml" title="آخر التحديثات — كوبون نور" href="/feed.xml" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        {/* GA4: الأوامر تنحفظ بـ dataLayer من البداية، وملف gtag.js الثقيل (185KB) يتحمّل
            مع أول تفاعل من الزائر (لمس/تمرير/ماوس/كيبورد) أو بعد 4 ثواني من اكتمال
            الصفحة، عشان ما يعلّق الجوال وقت الفتح. ما يضيع حدث: كل شي ينرسل لما يوصل الملف. */}
        <Script id="ga4-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            try {
              var isAdmin = location.pathname.indexOf('/admin') === 0;
              if (isAdmin) localStorage.setItem('cn_internal', '1');
              window['ga-disable-${GA_MEASUREMENT_ID}'] = isAdmin || localStorage.getItem('cn_internal') === '1';
            } catch (e) {}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
            (function () {
              var done = false, events = ['pointerdown', 'touchstart', 'scroll', 'mousemove', 'keydown'];
              function load() {
                if (done) return;
                done = true;
                events.forEach(function (e) { removeEventListener(e, load); });
                var s = document.createElement('script');
                s.async = true;
                s.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}';
                document.head.appendChild(s);
              }
              events.forEach(function (e) { addEventListener(e, load, { passive: true }); });
              function later() { setTimeout(load, 4000); }
              if (document.readyState === 'complete') later(); else addEventListener('load', later);
            })();
          `}
        </Script>
        <AnalyticsGuard />
        <NavProgress />
        {children}
        <Toaster position="bottom-center" richColors />
      </body>
    </html>
  );
}
