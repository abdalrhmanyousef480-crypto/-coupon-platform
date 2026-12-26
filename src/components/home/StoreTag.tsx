import Link from "next/link";
import { storeHubPath } from "@/lib/store-hub";
import { StoreLogo } from "@/components/ui/StoreLogo";

// White, red and navy paper, so the rail reads as one identity on the light page.
const PAPERS = ["bg-surface", "bg-accent text-white", "bg-surface", "bg-primary text-white", "bg-surface", "bg-accent text-white"];
const STRINGS = ["h-8", "h-20", "h-12", "h-24", "h-10", "h-16"];

/** One popular store as a paper swing tag. Must be a direct child of <TagRail>. */
export function StoreTag({
  store, couponCount, countLabel, index,
}: {
  store: { slug: string; name: string; logoUrl: string; hubCouponSlug?: string | null };
  couponCount: number;
  countLabel: string;
  index: number;
}) {
  const paper = PAPERS[index % PAPERS.length];
  const tinted = paper.includes("text-white");
  return (
    <li className="w-[136px] shrink-0 origin-top md:w-auto md:min-w-0 md:flex-1">
      <Link href={storeHubPath(store)} prefetch={false} className="block">
        <span aria-hidden="true" className={`mx-auto block w-0.5 bg-primary dark:bg-border-strong ${STRINGS[index % STRINGS.length]}`} />
        <span className="tag-shadow -mt-1 block">
          <span className={`tag-paper block px-3 pb-4 pt-9 text-center md:px-4 md:pb-5 md:pt-11 ${paper}`}>
            <StoreLogo name={store.name} logoUrl={store.logoUrl} size={85} priority={index < 3} className="aspect-square w-full rounded-sm" />
            <span className={`mt-3 block text-[15px] font-extrabold leading-snug md:text-base ${tinted ? "" : "text-primary"}`}>{store.name}</span>
            <span className={`mt-0.5 block text-[13px] ${tinted ? "" : "text-ink-muted"}`}>{couponCount} {countLabel}</span>
          </span>
        </span>
      </Link>
    </li>
  );
}
