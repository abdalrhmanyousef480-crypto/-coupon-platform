/** Section heading on a gift ribbon that comes in from the edge of the screen. The parent
 *  section must clip horizontal overflow; the words stay aligned with the content below. */
export function RibbonTitle({ children }: { children: React.ReactNode }) {
  return (
    <div data-reveal="ribbon" className="relative shrink-0 pe-7 drop-shadow-md md:pe-12">
      <span aria-hidden="true" className="ribbon absolute inset-y-0 -start-[50vw] end-0 bg-accent" />
      <h2 className="relative whitespace-nowrap pb-1.5 pt-2.5 text-[min(5.7vw,24px)] font-extrabold leading-tight text-white md:pb-2 md:pt-3 md:text-[30px]">{children}</h2>
    </div>
  );
}
