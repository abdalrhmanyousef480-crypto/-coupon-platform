/** Burgundy band with the page's H1, the same top as store and category pages. */
export function PageBand({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-accent py-9 text-white dark:bg-surface-alt md:py-12">
      <div className="mx-auto max-w-container px-5">
        <h1 className="text-[32px] font-extrabold text-white md:text-[44px]">{title}</h1>
        <p className="mt-1.5 text-[15px] leading-relaxed text-white/85 md:text-base">{children}</p>
      </div>
    </div>
  );
}
