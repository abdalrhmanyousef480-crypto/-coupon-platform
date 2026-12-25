"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import { cn, copyToClipboard, expiryLabel } from "@/lib/utils";
import { trackCouponClick } from "@/lib/actions";
import { trackEvent } from "@/lib/analytics";
import { getTranslator } from "@/lib/i18n";
import { StoreLogo } from "@/components/ui/StoreLogo";
import { storeHubPath, couponHubHref } from "@/lib/store-hub";

interface Props {
  coupon: {
    id: string; slug: string; type: "CODE" | "DEAL" | "CASHBACK"; code: string | null;
    discountLabel: string; titleAr: string; descriptionAr: string;
    isVerified: boolean; manuallyVerifiedAt?: Date | null; expiresAt: Date | null;
    storeUrl: string; affiliateUrl: string | null;
  };
  store: { slug: string; name: string; logoUrl: string; hubCouponSlug?: string | null };
}

/** Homepage coupon: a tear-off ticket with the same data and actions as CouponCard. */
export function CouponTicket({ coupon, store }: Props) {
  const [copied, setCopied] = useState(false);
  const t = getTranslator("ar");
  const code = coupon.code?.trim();
  const href = couponHubHref(store, coupon.slug);

  async function handleStub() {
    if (code && !copied) {
      if (await copyToClipboard(code)) {
        trackEvent("copy_coupon_code", { store_name: store.name, coupon_code: code });
        toast.success(t("coupon.codeCopiedToast"), { duration: 2000 });
        setCopied(true);
      } else {
        toast.error(t("coupon.copyFailed"));
      }
      return;
    }
    trackCouponClick(coupon.id).catch(() => {});
    trackEvent("go_to_store", { store_name: store.name });
    window.open(coupon.affiliateUrl || coupon.storeUrl, "_blank", "noopener,noreferrer");
  }

  const action = !code ? t("coupon.getDeal") : copied ? t("coupon.goToStore") : t("coupon.copyAction");

  return (
    <article className="ticket flex min-w-0 rounded-md bg-surface">
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <Link href={storeHubPath(store)} prefetch={false} className="shrink-0">
            <StoreLogo name={store.name} logoUrl={store.logoUrl} size={56} className="h-12 w-12 rounded-sm sm:h-14 sm:w-14" />
          </Link>
          <div className="min-w-0">
            <Link href={storeHubPath(store)} prefetch={false} className="block truncate text-[15px] font-bold text-primary">{store.name}</Link>
            {coupon.isVerified && (
              <span className={cn("flex items-center gap-1 text-[12.5px] font-medium", coupon.manuallyVerifiedAt ? "text-success" : "text-ink-muted")}>
                {coupon.manuallyVerifiedAt ? <><ShieldCheck className="h-3.5 w-3.5 shrink-0" />{t("coupon.verified")}</> : "التوثيق قيد المراجعة"}
              </span>
            )}
          </div>
        </div>
        <Link href={href} prefetch={false} className="mt-3.5 line-clamp-2 text-[17px] font-extrabold leading-snug text-primary hover:text-accent sm:text-xl sm:leading-snug">
          {coupon.titleAr}
        </Link>
        <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-ink-muted sm:text-sm sm:leading-relaxed">{coupon.descriptionAr}</p>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-3 text-[13px] text-ink-muted">
          <span>{t(`coupon.type.${coupon.type.toLowerCase()}`)}</span>
          <span className={cn("font-extrabold", /%/.test(coupon.discountLabel) ? "text-xl leading-none text-accent" : "text-primary")}>{coupon.discountLabel}</span>
          {coupon.expiresAt && <span>{expiryLabel(coupon.expiresAt, "ar")}</span>}
          <Link href={href} prefetch={false} className="font-bold text-accent underline underline-offset-4">{t("coupon.viewDetails")}</Link>
        </div>
      </div>
      <button
        type="button"
        onClick={handleStub}
        className={cn(
          "ticket-stub flex shrink-0 flex-col items-center justify-center gap-1.5 px-2 text-center text-white transition-colors duration-200",
          copied ? "bg-accent hover:bg-accent-hover" : "bg-primary hover:bg-primary-hover"
        )}
      >
        {code && <span dir="ltr" className={cn("max-w-full break-all font-code font-bold leading-tight", code.length > 7 ? "text-[15px] sm:text-xl" : "text-xl sm:text-[26px]")}>{code}</span>}
        <span className="text-[13px] font-bold sm:text-sm">{action}</span>
      </button>
    </article>
  );
}
