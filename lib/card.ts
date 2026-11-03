import type { CardProduct } from "@/components/ProductCard";
import { formatPrice, pick } from "./format";
import type { Locale, Product } from "./types";

// Product → the few localized fields a card needs (keeps client payloads small).
export function toCard(p: Product, locale: Locale): CardProduct {
  const [first, second] = p.images;
  return {
    handle: p.handle,
    title: pick(p.title, locale),
    price: formatPrice(p.price, locale),
    image: { src: first.src, alt: pick(first.alt, locale) },
    hoverImage: second?.src,
    available: p.available,
  };
}
