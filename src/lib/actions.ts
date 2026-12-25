"use server";

// ============================================================
// SERVER ACTIONS — تُستدعى مباشرة من مكونات Client بدون الحاجة
// لبناء API route منفصل لكل حدث بسيط. هذا هو النمط الموصى فيه
// بـ Next.js App Router للعمليات الخفيفة (تسجيل حدث، زيادة عداد).
// ============================================================
import { db } from "@/lib/db";

// Counters go through raw SQL on purpose: a Prisma update also bumps
// Coupon.updatedAt, which is the <lastmod> of the store page in sitemap.xml.
// Every page view was marking the page as "modified", so Google could not tell
// a really updated page from a visited one (Dec 2026).
export async function revealCoupon(couponId: string) {
  await db.$executeRaw`UPDATE coupons SET "revealCount" = "revealCount" + 1 WHERE id = ${couponId}`;
}

export async function trackCouponClick(couponId: string) {
  await db.$executeRaw`UPDATE coupons SET "clickCount" = "clickCount" + 1 WHERE id = ${couponId}`;
}

export async function trackCouponView(couponId: string) {
  await db.$executeRaw`UPDATE coupons SET "viewCount" = "viewCount" + 1 WHERE id = ${couponId}`;
}
