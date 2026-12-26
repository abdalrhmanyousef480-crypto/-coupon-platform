/** Same letter shapes people mix when typing Arabic: «اروشي» must find «أروشي». */
export const normalizeArabic = (text: string): string =>
  text.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[\u0640\u064B-\u0652]/g, "").replace(/\s+/g, " ").trim();
