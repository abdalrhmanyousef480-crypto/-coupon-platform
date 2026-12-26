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
  /** One part of a ticket that holds several codes: code and copy button side by side. */
  joined?: boolean;
}

/**
 * The code as a tear-off ticket (same shape as the homepage tickets): the code
 * sits on a quiet plate and the burgundy stub copies it. After copying, the
 * stub turns into "تم النسخ" and a "go to store" link appears under the ticket.
 * With several codes (`joined`) the page draws the ticket and each code is one part of it.
 * A deal without a code shows the store link straight away.
 */
export function HubCodeActions({ couponId, code, storeName, href, children, joined = false }: HubCodeActionsProps) {
  const trimmed = code?.trim() || null;
  const [copied, setCopied] = useState(!trimmed);
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  const maxSize = joined ? 27 : 34;
  // Close to the fitted size on the server, so the code does not jump on load.
  const startSize = trimmed ? Math.max(13, Math.min(maxSize, Math.floor((joined ? 138 : 156) / (trimmed.length * 0.74)))) : maxSize;

  // Long codes shrink to fit on one line instead of being cut ("DGK08…").
  useLayoutEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box || !text) return;
    const fit = () => {
      let size = maxSize;
      let spacing = 0.05;
      text.style.fontSize = `${size}px`;
      text.style.letterSpacing = `${spacing}em`;
      while (size > 11 && text.scrollWidth > box.clientWidth) {
        if (spacing > 0) spacing = 0;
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

  const plate = (
    <div className={`flex min-w-0 flex-1 items-center rounded-sm bg-surface-alt px-3 ${joined ? "h-[50px] md:h-[60px]" : "mt-3.5 h-[62px] md:h-[72px]"}`}>
      <div ref={boxRef} className="flex min-w-0 flex-1 items-center justify-center overflow-hidden">
        <span ref={textRef} dir="ltr" style={{ fontSize: startSize, letterSpacing: "0.05em" }} className="select-all whitespace-nowrap font-display font-extrabold leading-tight text-primary">
          {trimmed}
        </span>
      </div>
    </div>
  );

  if (joined) {
    const button = "flex w-[136px] shrink-0 items-center justify-center gap-2 rounded-sm text-[15px] font-extrabold text-white md:w-[190px] md:text-[17px]";
    return (
      <div className="space-y-2.5">
        {children}
        {trimmed && (
          <div className="flex gap-2.5">
            {plate}
            {copied ? (
              <span className={`${button} bg-success`} role="status"><Check className="h-5 w-5" aria-hidden="true" /> تم النسخ</span>
            ) : (
              <button type="button" onClick={handleCopy} className={`${button} bg-accent transition-colors hover:bg-accent-hover`}>
                <Copy className="h-5 w-5" aria-hidden="true" /> انسخ الكود
              </button>
            )}
          </div>
        )}
        {copied && storeLink}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {trimmed ? (
        <div className="tag-shadow">
          <div className="ticket ticket-hub flex rounded-md bg-surface">
            <div className="min-w-0 flex-1 py-5 pe-[18px] ps-5 md:py-7 md:pe-8 md:ps-7">
              {children}
              <div className="flex">{plate}</div>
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
        <div className="rounded-md bg-surface p-5 shadow-lg md:p-7">{children}<div className="mt-4">{storeLink}</div></div>
      )}
      {trimmed && copied && storeLink}
    </div>
  );
}
