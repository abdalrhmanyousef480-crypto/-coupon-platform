/** Section heading on a gift ribbon that comes in from the edge of the screen. The parent
 *  section must clip horizontal overflow; the words stay aligned with the content below.
 *  `wrap` lets long headings (store names) take a second line. */
export function RibbonTitle({ children, id, wrap = false }: { children: React.ReactNode; id?: string; wrap?: boolean }) {
  return (
    <div data-reveal="ribbon" className={`relative pe-7 drop-shadow-md md:pe-12 ${wrap ? "min-w-0" : "shrink-0"}`}>
      <span aria-hidden="true" className="ribbon absolute inset-y-0 -start-[50vw] end-0 bg-accent" />
      <h2 id={id} className={`relative pb-1.5 pt-2.5 font-extrabold leading-tight text-white md:pb-2 md:pt-3 ${wrap ? "text-[min(5.4vw,22px)] md:text-[26px]" : "whitespace-nowrap text-[min(5.7vw,24px)] md:text-[30px]"}`}>{children}</h2>
    </div>
  );
}
