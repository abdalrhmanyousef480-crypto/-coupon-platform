"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { applyAnalyticsGuard } from "@/lib/analytics";

/** Keeps GA disabled on /admin (and for browsers that opened /admin) across
 *  client-side navigations; the inline init script covers the first load. */
export function AnalyticsGuard() {
  const pathname = usePathname();
  useEffect(() => {
    applyAnalyticsGuard(pathname || "/");
  }, [pathname]);
  return null;
}
