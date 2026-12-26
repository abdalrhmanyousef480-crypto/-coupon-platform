"use client";

import { useState } from "react";
import { Search } from "lucide-react";

const PAGE = 12;

/** Same letter shapes people mix when typing Arabic store names. */
const normalize = (text: string) =>
  text.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[\u064B-\u0652]/g, "").trim();

/** Every ticket is in the HTML from the start (links stay crawlable); search and «show more» only hide rows. */
export function TicketList({ items, searchLabel }: {
  items: { key: string; search: string; node: React.ReactNode }[];
  searchLabel: string;
}) {
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const q = normalize(query);
  const matches = new Set(items.filter((item) => !q || normalize(item.search).includes(q)).map((item) => item.key));
  const isVisible = (key: string, i: number) => (q ? matches.has(key) : all || i < PAGE);
  const rest = items.length - PAGE;

  return (
    <div>
      {rest > 0 && (
        <label className="mb-6 flex max-w-xl items-center gap-3 rounded-full border-2 border-border-strong bg-surface px-5 transition-colors focus-within:border-accent">
          <Search className="h-5 w-5 shrink-0 text-ink-faint" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchLabel}
            aria-label={searchLabel}
            className="min-w-0 flex-1 border-none bg-transparent py-3.5 text-base text-ink outline-none placeholder:text-ink-faint"
          />
        </label>
      )}
      <ul className="grid gap-3 lg:grid-cols-2 lg:gap-5">
        {items.map((item, i) => (
          <li key={item.key} hidden={!isVisible(item.key, i)} className="min-w-0">{item.node}</li>
        ))}
      </ul>
      {q && matches.size === 0 && <p className="py-8 text-center text-ink-muted">ما لقينا متجر بهذا الاسم هنا. جرّب جزءًا أقصر من الاسم.</p>}
      {!q && !all && rest > 0 && (
        <div className="mt-7 text-center">
          <button type="button" onClick={() => setAll(true)} className="btn-primary btn-lg">عرض باقي المتاجر ({rest})</button>
        </div>
      )}
    </div>
  );
}
