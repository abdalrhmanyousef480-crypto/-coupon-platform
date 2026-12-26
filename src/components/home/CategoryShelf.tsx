import Link from "next/link";
import { cn } from "@/lib/utils";
import { storeHubPath } from "@/lib/store-hub";
import type { ShelfStore } from "@/lib/category-shelves";
import { StoreLogo } from "@/components/ui/StoreLogo";

/** One category as a shop shelf: store logos stand on the plank, the coupon count is its price sticker. */
export function CategoryShelf({ category, count, stores }: {
  category: { slug: string; nameAr: string };
  count: number;
  stores: ShelfStore[];
}) {
  // The most relevant store stands in the middle, slightly taller.
  const row = stores.length === 3 ? [stores[1], stores[0], stores[2]] : stores;
  const tall = stores[0]?.id;
  return (
    <li className="flex flex-col text-center">
      <div className="flex h-[62px] items-end justify-center gap-1.5 md:h-[92px] md:gap-2.5">
        {row.map((store) => (
          <Link key={store.id} href={storeHubPath(store)} prefetch={false}
            className={cn("min-w-0 transition-transform duration-200 hover:-translate-y-1", store.id === tall ? "w-[58px] md:w-[88px]" : "w-[48px] md:w-[70px]")}>
            <StoreLogo name={store.name} logoUrl={store.logoUrl} size={85} className="aspect-square w-full rounded-t-sm ring-1 ring-border" />
          </Link>
        ))}
      </div>
      <Link href={`/category/${category.slug}`} prefetch={false} className="group block">
        <span className="relative block h-[11px] rounded-sm bg-primary shadow-md">
          <span aria-hidden="true" className="absolute start-4 top-full h-4 w-1.5 rounded-b-sm bg-primary" />
          <span aria-hidden="true" className="absolute end-4 top-full h-4 w-1.5 rounded-b-sm bg-primary" />
        </span>
        <span className="relative z-10 -mt-1.5 inline-block rounded-sm bg-accent px-2.5 py-1 text-[13px] font-bold leading-tight text-white md:px-3.5 md:py-1.5 md:text-[15px]">{count} كوبون</span>
        <span className="mt-1.5 block text-xl font-extrabold leading-snug text-primary transition-colors group-hover:text-accent md:mt-2.5 md:text-[27px]">{category.nameAr}</span>
      </Link>
    </li>
  );
}
