import type { Locale, Localized } from "./types";

export function formatPrice(amount: number, locale: Locale) {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "MAD" }).format(amount);
}

export function pick(value: Localized, locale: Locale) {
  return value[locale] ?? value.en;
}

// Price of a variant: exact colour + size if known, else the lowest price for that colour,
// else the product's lowest price (demo data has no variants).
type Priced = { price: number; variants?: { color: string; size: string; price: number }[] };
export function variantPrice(p: Priced, color?: string, size?: string) {
  // Variants without a usable price are ignored rather than shown as "NaN".
  const ofColor = (p.variants ?? []).filter((v) => Number.isFinite(v.price) && (!color || v.color === color));
  const exact = ofColor.find((v) => v.size === size);
  if (exact) return exact.price;
  return ofColor.length ? Math.min(...ofColor.map((v) => v.price)) : p.price;
}
