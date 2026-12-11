"use client";

import { useState } from "react";
import { cn, getAvatarColor } from "@/lib/utils";

interface StoreLogoProps {
  name: string;
  logoUrl: string;
  size: number;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export function StoreLogo({ name, logoUrl, size, className, imgClassName, priority }: StoreLogoProps) {
  const [failed, setFailed] = useState(!logoUrl);

  if (failed) {
    return (
      <div
        className={cn("flex items-center justify-center shrink-0 overflow-hidden", className)}
        style={{ backgroundColor: getAvatarColor(name) }}
      >
        <span
          className="font-bold text-white leading-none select-none"
          style={{ fontSize: size * 0.42 }}
          aria-hidden="true"
        >
          {name.trim().charAt(0).toUpperCase()}
        </span>
        <span className="sr-only">{name}</span>
      </div>
    );
  }

  // المتاجر الجديدة فقط تستخدم مسار الشعار الرسمي الداخلي وتُعرض كاملة بدون قص.
  if (logoUrl.startsWith("/api/store-logo/")) {
    return (
      <div className={cn("relative bg-surface-alt overflow-hidden shrink-0", className)}>
        <img
          src={logoUrl}
          alt={name}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className={cn("h-full w-full object-contain p-1.5", imgClassName)}
          onError={() => setFailed(true)}
        />
      </div>
    );
  }

  // شعارات Supabase تمر عبر /images/logo (مصغّرة، كاش سنة، noimageindex) عشان
  // جوجل ما يختار الشعار بدل صورة الكوبون بنتائج الصور. نفس الشكل (object-cover).
  if (/^(?:https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/store-logos\/|https:\/\/www\.google\.com\/s2\/favicons\?)/.test(logoUrl)) {
    const w = Math.min(256, Math.round(size * 3));
    return (
      <div className={cn("relative bg-surface-alt overflow-hidden shrink-0", className)}>
        <img
          src={`/images/logo?w=${w}&src=${encodeURIComponent(logoUrl)}`}
          alt={name}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className={cn("absolute inset-0 h-full w-full object-cover", imgClassName)}
          onError={() => setFailed(true)}
        />
      </div>
    );
  }

  // باقي المصادر (قليلة): الرابط الخام قابل للفهرسة، ولا نقدر نرسل له noimageindex.
  // نعرضه كخلفية CSS: جوجل ما يفهرس صور CSS، فما يلتقط الشعار بدل صورة الكود،
  // ويبقى الشعار ظاهر للزائر. تحته حرف المتجر احتياطًا لو فشل التحميل.
  return (
    <div
      role="img"
      aria-label={name}
      className={cn("relative overflow-hidden shrink-0 flex items-center justify-center", className)}
      style={{ backgroundColor: getAvatarColor(name) }}
    >
      <span className="font-bold text-white leading-none select-none" style={{ fontSize: size * 0.42 }} aria-hidden="true">
        {name.trim().charAt(0).toUpperCase()}
      </span>
      <div
        aria-hidden="true"
        className={cn("absolute inset-0 bg-cover bg-center", imgClassName)}
        style={{ backgroundImage: `url("${logoUrl.replace(/["\\\n\r]/g, "")}")` }}
      />
    </div>
  );
}
