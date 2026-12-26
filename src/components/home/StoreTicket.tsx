import Link from "next/link";
import { shortArabicName } from "@/lib/utils";
import { storeHubPath } from "@/lib/store-hub";
import { StoreLogo } from "@/components/ui/StoreLogo";

/** A store that has no code right now, in the same shape as CouponTicket. */
export function StoreTicket({ store }: { store: { slug: string; name: string; logoUrl: string; hubCouponSlug?: string | null } }) {
  return (
    <article className="ticket relative flex min-h-[96px] min-w-0 rounded-md bg-surface-alt md:min-h-[116px]">
      <div className="flex min-w-0 flex-1 items-center gap-3 py-3 pe-4 ps-3 md:gap-5 md:p-5">
        <StoreLogo name={store.name} logoUrl={store.logoUrl} size={76} className="h-[60px] w-[60px] rounded-sm md:h-[76px] md:w-[76px]" />
        <div className="min-w-0">
          <p className="truncate text-base font-extrabold leading-snug text-primary md:text-xl">{shortArabicName(store.name)}</p>
          <Link href={storeHubPath(store)} prefetch={false} className="mt-0.5 line-clamp-2 text-[13.5px] leading-snug text-ink-muted after:absolute after:inset-0 md:text-[15px]">عروض {store.name}</Link>
        </div>
      </div>
      <span aria-hidden="true" className="ticket-stub flex shrink-0 items-center justify-center bg-primary px-2 text-center text-[13px] font-bold text-white md:text-sm">صفحة المتجر</span>
    </article>
  );
}
