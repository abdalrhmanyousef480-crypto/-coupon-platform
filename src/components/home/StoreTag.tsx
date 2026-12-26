import Link from "next/link";
import { storeHubPath } from "@/lib/store-hub";
import { shortArabicName } from "@/lib/utils";
import { ropeY } from "@/lib/rope";
import { StoreLogo } from "@/components/ui/StoreLogo";

// White, red and navy paper, so the rail reads as one identity on the light page.
const PAPERS = ["bg-surface", "bg-accent text-white", "bg-surface", "bg-primary text-white", "bg-surface", "bg-accent text-white"];

/** One popular store as a paper swing tag. Must be a direct child of <TagRail>. */
export function StoreTag({
  store, couponCount, countLabel, index, total,
}: {
  store: { slug: string; name: string; logoUrl: string; hubCouponSlug?: string | null };
  couponCount: number;
  countLabel: string;
  index: number;
  total: number;
}) {
  const paper = PAPERS[index % PAPERS.length];
  const knot = Math.round(ropeY((index + 0.5) / total));
  const tinted = paper.includes("text-white");
  return (
    <li style={{ transformOrigin: `50% ${knot}px` }} className="relative w-[136px] shrink-0 md:w-auto md:min-w-0 md:flex-1">
      <Link href={storeHubPath(store)} prefetch={false} data-reveal="tag" className="block">
        <svg aria-hidden="true" viewBox="0 0 16 40" fill="none" style={{ marginTop: knot - 1 }}
          className="relative z-10 mx-auto -mb-[17px] block h-10 w-4 stroke-primary stroke-2 dark:stroke-border-strong">
          <path d="M8 39C0 27 1 7 8 1C15 7 16 27 8 39Z" />
        </svg>
        <span className="tag-shadow block">
          <span className={`tag-paper block px-3 pb-4 pt-9 text-center md:px-4 md:pb-5 md:pt-11 ${paper}`}>
            <StoreLogo name={store.name} logoUrl={store.logoUrl} size={85} priority={index < 3} className="aspect-square w-full rounded-sm" />
            <span className={`mt-3 block text-[15px] font-extrabold leading-snug md:text-base ${tinted ? "" : "text-primary"}`}>{shortArabicName(store.name)}</span>
            <span className={`mt-0.5 block text-[13px] ${tinted ? "" : "text-ink-muted"}`}>{couponCount} {countLabel}</span>
          </span>
        </span>
      </Link>
    </li>
  );
}
