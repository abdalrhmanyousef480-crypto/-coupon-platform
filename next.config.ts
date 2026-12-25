import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sharp حزمة native (binaries) — لازم تبقى خارج bundle الخادم بدل ما
  // يحاول webpack يحزمها، وإلا ينكسر الـ build (مطلوبة لتحويل شعارات
  // المتاجر المرفوعة إلى WebP، راجع src/lib/actions-upload.ts)
  serverExternalPackages: ["sharp"],
  // روابط قديمة من قبل المنصة الحالية (نمط /YYYY/MM/slug.html) لسا جوجل
  // يفهرسها ويرتّبها — ما لها أي أثر بقاعدة البيانات ولا بتاريخ git، فما
  // بتمرّ على findRedirect (اللي يشتغل بس جوا المسارات الديناميكية
  // الموجودة). 301 صريح (مو 308 الافتراضي لـ permanent) عشان يطابق حرفيًا
  // الـ redirects المحفوظة بجدول Redirect.
  async redirects() {
    return [
      // روابط Blogger القديمة ذات نية بحث واضحة في Search Console.
      // Two Blogger migrations already mapped in public.redirects.
      // Their original /YYYY/MM/... routes never reach the DB-only dynamic-page redirect handler.
      { source: "/2024/10/acr943645.html", destination: "/store/temu/coupon/temu-discount-code", statusCode: 301 },
      { source: "/2024/11/50-noorar-console_39.html", destination: "/store/tryndywl-or-trendyol/coupon/tryndywl-or-trendyol-discount-code", statusCode: 301 },
      // نحولها مباشرة لأقرب صفحة حديثة مكافئة بدل ترك إشاراتها تتشتت أو تنتهي بـ 404.
      { source: "/2025/12/iherb.html", destination: "/store/iherb/coupon/iherb-discount-code", statusCode: 301 },
      { source: "/2025/12/iherb-discount-code-body-font-family.html", destination: "/store/iherb/coupon/iherb-discount-code", statusCode: 301 },
      { source: "/2024/10/ccx9798-function-copytexttext-const-el_7.html", destination: "/store/kalw-or-calo/coupon/kalw-or-calo-discount-code", statusCode: 301 },
      { source: "/2024/10/ccx9798-function-copytexttext-const-el_27.html", destination: "/store/hawraaabaya/coupon/hawraaabaya-discount-code", statusCode: 301 },
      { source: "/2025/12/no10.html", destination: "/store/mmzwrld-or-mumzworld/coupon/mmzwrld-or-mumzworld-discount-code", statusCode: 301 },
      { source: "/2025/12/nou10.html", destination: "/store/mmzwrld-or-mumzworld/coupon/mmzwrld-or-mumzworld-discount-code", statusCode: 301 },
      { source: "/2025/12/no10-2026.html", destination: "/store/mmzwrld-or-mumzworld/coupon/mmzwrld-or-mumzworld-discount-code", statusCode: 301 },
      // Guides that competed with their own store page for the same searches (owner decision, 25 Dec 2026).
      { source: "/blog/alesaei-aes-guide-2026", destination: "/store/alesaei-aes", statusCode: 301 },
      { source: "/blog/faisalaldayel-guide-2026", destination: "/store/faisalaldayel", statusCode: 301 },
    ];
  },
  // Basic security headers (Screaming Frog audit, Nov 2026). No CSP on purpose:
  // GA, inline JSON-LD and next/og would need a carefully tuned policy.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  images: {
    // Store logos are NOT optimizer sources any more (owner decision, Nov 2026):
    // pages serve them via /images/logo (noimageindex), and old
    // /_next/image?url=<logo> URLs that Google indexed now fail, so Google drops
    // them instead of showing a store logo in place of the coupon card.
    // (Vercel does not apply next.config headers to /_next/image.)
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      // صور المقالات المرفوعة عبر لوحة التحكم (Supabase Storage)
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/article-images/**" },
      // ضيف هون أي دومين تاني رح تستضيف عليه صور المتاجر/الكوبونات
      // (مثلًا لو ربطت Cloudinary أو Vercel Blob لاحقًا)
    ],
  },
  eslint: {
    // نخلي الـ lint يشتغل يدويًا (npm run lint) بدل ما يوقف الـ build،
    // لأنه ببيئة الإنتاج الأولى بيكون فيه تحذيرات بسيطة طبيعية
    ignoreDuringBuilds: false,
  },
  experimental: {
    // كل worker بولّد صفحات SSG بيشارك نفس PrismaClient الواحد (singleton
    // معطّل عمدًا وقت build، راجع db.ts) — بالـ default (تزامن 8 صفحات/worker)
    // هذا يعني حتى 16-24+ استعلام Prisma متزامن عالنفس الاتصال الواحد، وقت
    // ذروة كذا worker مع بعض بيضغط على PgBouncer (Supabase) لحد الفشل بـ
    // P2024 "Timed out fetching a new connection from the pool" — بشكل
    // عشوائي (أي صفحة SSG تصادف توصل وقت الذروة). جربنا تحديد connection_limit
    // على DATABASE_URL كحل، لكنه بالعكس زوّد الفشل (بيقيّد كل worker على
    // اتصال واحد بس، فيصير queueing أسوأ جوا نفس الـ worker). الحل الأسلم:
    // نقلّل التزامن (أقل ضغط لحظي) ونخلي Next يعيد محاولة أي صفحة تفشل
    // بخطأ عابر بدل ما يفشّل الـ build كله فورًا.
    staticGenerationRetryCount: 3,
    staticGenerationMaxConcurrency: 4,
    // رفع الصور عبر Server Action (مقالات/شعارات): الافتراضي 1MB وصور الجوال أكبر.
    // الحد على Vercel حوالي 4.5MB، والمتصفح يصغّر الصورة قبل الرفع.
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
