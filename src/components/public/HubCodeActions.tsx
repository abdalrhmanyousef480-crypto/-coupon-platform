"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Check, Copy, ArrowUpLeft } from "lucide-react";
import { copyToClipboard } from "@/lib/utils";
import { trackCouponClick } from "@/lib/actions";
import { trackEvent } from "@/lib/analytics";

interface HubCodeActionsProps {
  couponId: string;
  code: string | null;
  storeName: string;
  /** Affiliate destination when set, otherwise the merchant URL. */
  href: string;
  /** Card heading and status, shown above the code on the ticket. */
  children: React.ReactNode;
  /** The page's main code is larger than the other codes. */
  large?: boolean;
}

/**
 * The code as a tear-off ticket (same shape as the homepage tickets): the code
 * sits in a dashed frame and the burgundy stub copies it. After copying, the
 * stub turns into "تم النسخ" and a "go to store" link appears under the ticket.
 * A deal without a code shows the store link straight away.
 */
export function HubCodeActions({ couponId, code, storeName, href, children, large = false }: HubCodeActionsProps) {
  const trimmed = code?.trim() || null;
  const [copied, setCopied] = useState(!trimmed);
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  const maxSize = large ? 50 : 34;
  // Close to the fitted size on the server, so the code does not jump on load.
  const startSize = trimmed ? Math.max(13, Math.min(maxSize, Math.floor(156 / (trimmed.length * 0.8)))) : maxSize;

  // Long codes shrink to fit on one line instead of being cut ("DGK08…").
  useLayoutEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box || !text) return;
    const fit = () => {
      let size = maxSize;
      let spacing = 0.12;
      text.style.fontSize = `${size}px`;
      text.style.letterSpacing = `${spacing}em`;
      while (size > 13 && text.scrollWidth > box.clientWidth) {
        if (spacing > 0.04) spacing = Math.max(0.04, spacing - 0.04);
        else size -= 1;
        text.style.fontSize = `${size}px`;
        text.style.letterSpacing = `${spacing}em`;
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    let cancelled = false;
    document.fonts?.ready?.then(() => { if (!cancelled) fit(); });
    return () => { cancelled = true; observer.disconnect(); };
  }, [trimmed, maxSize]);

  async function handleCopy() {
    if (!trimmed) return;
    const ok = await copyToClipboard(trimmed);
    if (ok) {
      trackEvent("copy_coupon_code", { store_name: storeName, coupon_code: trimmed });
      toast.success(`تم نسخ الكود ${trimmed}`, { duration: 2000 });
      setCopied(true);
    } else {
      toast.error("تعذّر النسخ، انسخ الكود يدويًا");
    }
  }

  const storeLink = (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      onClick={() => { trackCouponClick(couponId).catch(() => {}); trackEvent("go_to_store", { store_name: storeName }); }}
      className="flex h-[52px] items-center justify-center gap-2 rounded-md border-[1.5px] border-primary bg-surface text-[15px] font-extrabold text-primary transition-colors hover:bg-surface-alt"
    >
      الذهاب إلى متجر {storeName} <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
    </a>
  );

  return (
    <div className="space-y-3">
      {trimmed ? (
        <div className={large ? "tag-shadow" : "drop-shadow-md"}>
          <div className="ticket ticket-hub flex rounded-md bg-surface">
            <div className={`min-w-0 flex-1 ps-5 pe-[18px] md:ps-7 md:pe-8 ${large ? "py-5 md:py-7" : "py-4 md:py-5"}`}>
              {children}
              <div className={`mt-3.5 flex items-center justify-center rounded-sm border-2 border-dashed border-accent bg-accent-soft px-3 ${large ? "h-[84px]" : "h-[60px]"}`}>
                <div ref={boxRef} className="flex min-w-0 flex-1 items-center justify-center overflow-hidden">
                  <span ref={textRef} dir="ltr" style={{ fontSize: startSize, letterSpacing: "0.12em" }} className="select-all whitespace-nowrap font-code font-bold leading-none text-accent">
                    {trimmed}
                  </span>
                </div>
              </div>
            </div>
            {copied ? (
              <span className="ticket-stub flex flex-col items-center justify-center gap-2.5 px-2 text-center text-base font-extrabold leading-snug text-white md:text-lg shrink-0 bg-success" role="status">
                <Check className="h-7 w-7" aria-hidden="true" /> <span>تم النسخ</span>
              </span>
            ) : (
              <button type="button" onClick={handleCopy}
                className="ticket-stub flex flex-col items-center justify-center gap-2.5 px-2 text-center text-base font-extrabold leading-snug text-white md:text-lg shrink-0 bg-accent transition-colors hover:bg-accent-hover">
                <Copy className="h-7 w-7" aria-hidden="true" /> <span>انسخ الكود</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className={`rounded-md bg-surface p-5 md:p-7 ${large ? "shadow-lg" : "shadow-md"}`}>{children}<div className="mt-4">{storeLink}</div></div>
      )}
      {trimmed && copied && storeLink}
    </div>
  );
}
