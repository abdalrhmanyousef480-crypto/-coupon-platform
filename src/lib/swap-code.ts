/**
 * Replaces the OLD coupon code with the new one wherever it stands as a whole
 * word. Shared by the admin editor (live preview) and the save action.
 * No lookbehind: the editor also runs on older iPhones that don't support it.
 */
export function swapCode(text: string | null | undefined, oldCode: string | null | undefined, newCode: string | null | undefined): string | null {
  if (!text) return text ?? null;
  const from = oldCode?.trim();
  const to = newCode?.trim();
  if (!from || !to || from.toUpperCase() === to.toUpperCase()) return text;
  const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(`(^|[^A-Za-z0-9])${escaped}(?![A-Za-z0-9])`, "gi"), (_m, before: string) => `${before}${to}`);
}

/**
 * Same swap for free text (title, description, terms). Skipped when the old
 * "code" could be an ordinary part of the sentence: a bare number like 20
 * (would turn "20%" into the code) or a word of the store's own name.
 */
export function swapCodeInText(text: string, oldCode: string | null | undefined, newCode: string | null | undefined, storeName: string): string {
  const from = oldCode?.trim();
  if (!from || from.length < 3 || /^\d+$/.test(from)) return text;
  if (swapCode(storeName, from, "\u0000") !== storeName) return text;
  return swapCode(text, from, newCode) ?? text;
}
