/** Loose thread from a pin under a section heading; it draws itself when the section arrives. */
export function Thread() {
  return (
    <svg data-reveal="thread" aria-hidden="true" viewBox="0 0 132 20" fill="none" className="mt-1.5 block h-5 w-[132px] md:mt-2 md:h-6 md:w-[158px]">
      <path pathLength={1} d="M125 6C104 21 74 21 48 11S10 3 4 11" strokeWidth={2.5} strokeLinecap="round" className="stroke-primary dark:stroke-border-strong" />
      <circle cx={125} cy={6} r={5.5} className="fill-accent" />
    </svg>
  );
}
