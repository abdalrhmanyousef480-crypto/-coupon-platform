import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ShelfStore } from "@/lib/category-shelves";
import { StoreLogo } from "@/components/ui/StoreLogo";

/** One category as a shop shelf: store logos stand on the plank, the coupon count is its price sticker.
 *  The whole shelf opens the category page; the logos are not links (owner decision, 26 Dec 2026). */
export function CategoryShelf({ category, count, stores }: {
  category: { slug: string; nameAr: string };
  count: number;
  stores: ShelfStore[];
}) {
  // The most relevant store stands in the middle, slightly taller.
  const row = stores.length === 3 ? [stores[1], stores[0], stores[2]] : stores;
  const tall = stores[0]?.id;
  return (
    <li data-reveal="shelf" className="group relative flex flex-col text-center">
      <div className="flex h-[62px] items-end justify-center gap-1.5 md:h-[92px] md:gap-2.5">
        {row.map((store) => (
          <div key={store.id} data-part="logo"
            className={cn("min-w-0", store.id === tall ? "w-[58px] md:w-[88px]" : "w-[48px] md:w-[70px]")}>
            <StoreLogo name={store.name} logoUrl={store.logoUrl} size={85} className="aspect-square w-full rounded-t-sm ring-1 ring-border" />
          </div>
        ))}
      </div>
      <Link href={`/category/${category.slug}`} prefetch={false} className="block after:absolute after:inset-0 after:z-20">
        <span data-part="plank" className="relative block h-[11px] rounded-sm bg-primary shadow-md">
          <span aria-hidden="true" className="absolute start-4 top-full h-4 w-1.5 rounded-b-sm bg-primary" />
          <span aria-hidden="true" className="absolute end-4 top-full h-4 w-1.5 rounded-b-sm bg-primary" />
        </span>
        <span data-part="sticker" className="relative z-10 -mt-1.5 inline-block rounded-sm bg-accent px-2.5 py-1 text-[13px] font-bold leading-tight text-white md:px-3.5 md:py-1.5 md:text-[15px]">{count} كوبون</span>
        <span data-part="name" className="mt-1.5 block text-xl font-extrabold leading-snug text-primary transition-colors group-hover:text-accent md:mt-2.5 md:text-[27px]">{category.nameAr}</span>
      </Link>
    </li>
  );
}
