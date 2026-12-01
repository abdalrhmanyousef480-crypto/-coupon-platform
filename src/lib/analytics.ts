/**
 * GA4 helpers (client only).
 *
 * - copy_coupon_code / go_to_store: the two actions that matter for a coupon
 *   site; marked as key events in GA4 Admin.
 * - Internal traffic: visiting /admin flags this browser, and GA is disabled
 *   on every page for that browser, so the owner's own visits never count.
 */
// Same id as GA_MEASUREMENT_ID in seo.ts; not imported to keep seo.ts out of client bundles.
const GA_MEASUREMENT_ID = "G-H89G3P8BY4";

const INTERNAL_KEY = "cn_internal";

type Gtag = (...args: unknown[]) => void;

function gtag(): Gtag | null {
  if (typeof window === "undefined") return null;
  const fn = (window as unknown as { gtag?: Gtag }).gtag;
  return typeof fn === "function" ? fn : null;
}

export function isInternalBrowser(): boolean {
  try {
    return window.localStorage.getItem(INTERNAL_KEY) === "1";
  } catch {
    return false;
  }
}

/** Disables GA for this browser (admin pages, or a browser flagged by them). */
export function applyAnalyticsGuard(pathname: string): void {
  if (typeof window === "undefined") return;
  const isAdmin = pathname.startsWith("/admin");
  if (isAdmin) {
    try {
      window.localStorage.setItem(INTERNAL_KEY, "1");
    } catch {
      /* storage may be blocked; the admin check below still applies */
    }
  }
  (window as unknown as Record<string, boolean>)[`ga-disable-${GA_MEASUREMENT_ID}`] =
    isAdmin || isInternalBrowser();
}

export function trackEvent(name: "copy_coupon_code" | "go_to_store", params: Record<string, string>): void {
  const fn = gtag();
  if (!fn || isInternalBrowser()) return;
  fn("event", name, params);
}
