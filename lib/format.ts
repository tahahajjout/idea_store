import type { Locale, Localized } from "./types";

export function formatPrice(amount: number, locale: Locale) {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "MAD" }).format(amount);
}

export function pick(value: Localized, locale: Locale) {
  return value[locale] ?? value.en;
}
