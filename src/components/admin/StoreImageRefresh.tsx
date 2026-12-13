"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { refreshStoreImage } from "@/lib/actions-store";

/**
 * Re-render the store page image. «تجديد الصورة» keeps the same URL; «رابط صورة
 * جديد» (last resort, for an image Google dropped) gives it a new file name.
 */
export function StoreImageRefresh({ storeId }: { storeId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function run(newUrl: boolean) {
    setMessage(null);
    setConfirming(false);
    startTransition(async () => {
      const res = await refreshStoreImage(storeId, newUrl);
      setMessage(res.success
        ? { ok: true, text: newUrl ? "تم — صورة برابط جديد. اطلب فهرسة صفحة المتجر من Search Console." : "تم تجديد الصورة وتحديث الصفحة." }
        : { ok: false, text: res.error });
      if (res.success) router.refresh();
    });
  }

  return (
    <div className="mt-4 border-t border-border pt-4">
      <button type="button" disabled={pending} onClick={() => run(false)} className="btn-secondary disabled:opacity-60">
        {pending ? "جاري التجديد…" : "تجديد الصورة"}
      </button>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-bold text-ink-muted">اختفت من جوجل؟ رابط صورة جديد</summary>
        <p className="mt-2 text-sm leading-7 text-ink-muted">
          يغيّر اسم ملف الصورة، فيعاملها جوجل كصورة جديدة. الرابط القديم يحوّل للجديد. استخدمه فقط للمتجر اللي اختفت صورته، لأنه يضيّع إشارات الرابط القديم.
        </p>
        {confirming ? (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-ink">متأكد؟ هذا آخر حل للمتجر اللي اختفت صورته من جوجل.</span>
            <button type="button" disabled={pending} onClick={() => run(true)} className="btn-secondary disabled:opacity-60">نعم، غيّر الرابط</button>
            <button type="button" disabled={pending} onClick={() => setConfirming(false)} className="text-sm font-bold text-ink-muted">إلغاء</button>
          </div>
        ) : (
          <button type="button" disabled={pending} onClick={() => setConfirming(true)} className="btn-secondary mt-2 disabled:opacity-60">
            رابط صورة جديد
          </button>
        )}
      </details>
      {message && <p role="status" className={`mt-3 text-sm font-bold ${message.ok ? "text-ink" : "text-accent"}`}>{message.text}</p>}
    </div>
  );
}
