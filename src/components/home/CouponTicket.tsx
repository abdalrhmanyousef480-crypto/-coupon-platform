"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import { cn, copyToClipboard, expiryLabel, shortArabicName } from "@/lib/utils";
import { trackCouponClick } from "@/lib/actions";
import { trackEvent } from "@/lib/analytics";
import { getTranslator } from "@/lib/i18n";
import { StoreLogo } from "@/components/ui/StoreLogo";
import { couponHubHref } from "@/lib/store-hub";

interface Props {
  coupon: {
    id: string; slug: string; type: "CODE" | "DEAL" | "CASHBACK"; code: string | null;
    discountLabel: string; titleAr: string;
    isVerified: boolean; manuallyVerifiedAt?: Date | null; expiresAt: Date | null;
    storeUrl: string; affiliateUrl: string | null;
  };
  store: { slug: string; name: string; logoUrl: string; hubCouponSlug?: string | null };
}

/** Homepage coupon: a compact tear-off ticket; the full description lives on the store page. */
export function CouponTicket({ coupon, store }: Props) {
  const [copied, setCopied] = useState(false);
  const t = getTranslator("ar");
  const code = coupon.code?.trim();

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

  const action = !code ? t("coupon.getDeal") : copied ? t("coupon.goToStore") : "انسخ الكود";

  return (
    <article data-reveal="ticket" className="ticket relative flex min-h-[96px] min-w-0 rounded-md bg-surface-alt md:min-h-[116px]">
      <div className="flex min-w-0 flex-1 items-center gap-3 py-3 pe-4 ps-3 md:gap-5 md:p-5">
        <StoreLogo name={store.name} logoUrl={store.logoUrl} size={76} className="h-[60px] w-[60px] rounded-sm md:h-[76px] md:w-[76px]" />
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-base font-extrabold leading-snug text-primary md:text-xl md:leading-snug">
            <span className="truncate">{shortArabicName(store.name)}</span>
            {coupon.isVerified && coupon.manuallyVerifiedAt && (
              <><ShieldCheck className="h-4 w-4 shrink-0 text-success" aria-hidden="true" /><span className="sr-only">{t("coupon.verified")}</span></>
            )}
            {/%/.test(coupon.discountLabel) && <span className="shrink-0 text-accent">{coupon.discountLabel}</span>}
          </p>
          {/* The coupon title stays the link text (it carries the store's search phrase) and covers the whole ticket. */}
          <Link href={couponHubHref(store, coupon.slug)} prefetch={false} className="mt-0.5 line-clamp-2 text-[13.5px] leading-snug text-ink-muted after:absolute after:inset-0 hover:text-accent md:text-[15px] md:leading-snug">
            {coupon.titleAr}
          </Link>
          {coupon.expiresAt && <p className="mt-0.5 text-xs text-ink-muted">{expiryLabel(coupon.expiresAt, "ar")}</p>}
        </div>
      </div>
      <button
        type="button"
        onClick={handleStub}
        className={cn(
          "ticket-stub relative z-10 flex shrink-0 flex-col items-center justify-center gap-1 px-2 text-center text-white transition-colors duration-200",
          copied ? "bg-primary hover:bg-primary-hover" : "bg-accent hover:bg-accent-hover"
        )}
      >
        {code && <span dir="ltr" className={cn("max-w-full break-all font-code font-bold leading-tight", code.length > 7 ? "text-[15px] md:text-xl" : "text-lg md:text-2xl")}>{code}</span>}
        <span className="text-[13px] font-medium md:text-sm">{action}</span>
      </button>
    </article>
  );
}
