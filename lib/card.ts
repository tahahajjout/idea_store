import type { CardProduct } from "@/components/ProductCard";
import { formatPrice, pick, variantPrice } from "./format";
import type { Locale, Product } from "./types";

// Product → the few localized fields a card needs (keeps client payloads small).
// With a colour code, the card shows that colour's photos and links to that colour.
export function toCard(p: Product, locale: Locale, color?: string): CardProduct {
  const photos = color ? p.images.filter((img) => img.color === color) : [];
  const [first, second] = photos.length ? photos : p.images;
  return {
    handle: p.handle,
    title: pick(p.title, locale),
    price: formatPrice(color ? variantPrice(p, color) : p.price, locale),
    image: { src: first.src, alt: pick(first.alt, locale) },
    hoverImage: second?.src,
    available: p.available,
    color: photos.length ? color : undefined,
  };
}
