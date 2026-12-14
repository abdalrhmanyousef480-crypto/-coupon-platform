import { cn, getAvatarColor } from "@/lib/utils";

/**
 * Store logo for store/coupon pages: a CSS background, rendered on the SERVER.
 * StoreLogo is a client component, so its `logoUrl` prop was serialized into the
 * page's HTML (RSC payload) as a raw storage URL — Google read it there and showed
 * store logos as the page image. Here only the /images/logo proxy path (noimageindex)
 * ever reaches the HTML. Keep this file free of "use client".
 */
interface Props {
  name: string;
  logoUrl: string;
  size: number;
  className?: string;
}

const PROXIED = /^(?:https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/store-logos\/|https:\/\/www\.google\.com\/s2\/favicons\?)/;

export function StoreLogoCss({ name, logoUrl, size, className }: Props) {
  if (!logoUrl) {
    return (
      <div className={cn("flex items-center justify-center shrink-0 overflow-hidden", className)} style={{ backgroundColor: getAvatarColor(name) }}>
        <span className="font-bold text-white leading-none select-none" style={{ fontSize: size * 0.42 }} aria-hidden="true">
          {name.trim().charAt(0).toUpperCase()}
        </span>
        <span className="sr-only">{name}</span>
      </div>
    );
  }
  const official = logoUrl.startsWith("/api/store-logo/");
  const src = PROXIED.test(logoUrl) ? `/images/logo?w=${Math.min(256, Math.round(size * 3))}&src=${encodeURIComponent(logoUrl)}` : logoUrl;
  return (
    <div role="img" aria-label={name} className={cn("relative bg-surface-alt overflow-hidden shrink-0", className)}>
      <div
        aria-hidden="true"
        className={cn("absolute bg-center bg-no-repeat", official ? "inset-1.5 bg-contain" : "inset-0 bg-cover")}
        style={{ backgroundImage: `url("${src.replace(/["\\\n\r]/g, "")}")` }}
      />
    </div>
  );
}
