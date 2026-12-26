import { Plus } from "lucide-react";

/** Premium accordion group shared by the store and coupon detail pages —
 *  divided rows between hairlines, and a Plus icon that rotates/tints on open. */
export function FaqAccordion({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="divide-y divide-border border-y border-border">
      {items.map((item, i) => (
        <details key={i} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-primary transition-colors hover:text-accent">
            {item.question}
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-alt text-ink-muted transition-all duration-300 ease-out group-open:rotate-45 group-open:bg-accent-soft group-open:text-accent">
              <Plus className="h-4 w-4" />
            </span>
          </summary>
          <p className="pb-5 text-sm leading-relaxed text-ink-muted">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
