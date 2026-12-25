// ============================================================
// ROBOTS.TXT الديناميكي — يمنع زحف الـ API ويسمح بكل شي تاني.
// /admin مو محجوبة هون قصدًا: هي محمية بتسجيل الدخول وعليها noindex، والحجب
// بـ robots كان يمنع جوجل يقرأ الـ noindex فظهرت /admin بنتائج البحث (ديسمبر 2026).
// ============================================================
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// قرار مالك الموقع (GEO): السماح صراحة لكل زواحف الذكاء الاصطناعي
// المعروفة بدل الاعتماد على قاعدة `*` الافتراضية بشكل ضمني — عشان
// نضمن أهلية الظهور/الاقتباس بمحركات الإجابة (ChatGPT/Perplexity/...)
// ونوثّق القرار صراحة بدل ما يكون "سهو" ممكن ينعكس لاحقًا بالغلط.
const AI_CRAWLER_USER_AGENTS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "CCBot",
  "ClaudeBot",
  "anthropic-ai",
  "PerplexityBot",
  "Google-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        disallow: ["/api"],
        // صور شعارات المتاجر مسار عام تُعرض داخل صفحات المتاجر،
        // فنسمح لـ Google بجلبها بدون فتح باقي مسارات API.
        allow: ["/", "/api/store-logo/"],
      },
      ...AI_CRAWLER_USER_AGENTS.map((userAgent) => ({
        userAgent,
        disallow: ["/api"],
        // صور شعارات المتاجر مسار عام تُعرض داخل صفحات المتاجر،
        // فنسمح لـ Google بجلبها بدون فتح باقي مسارات API.
        allow: ["/", "/api/store-logo/"],
      })),
    ],
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/feed.xml`],
  };
}
