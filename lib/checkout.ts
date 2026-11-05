// Server-only: turns the cart kept in the browser into a Shopify cart and returns its checkout
// page. Prices, stock and payment are then handled by Shopify's own checkout.
import { getProduct } from "./catalog";
import { storefront } from "./shopify";
import type { CartLine } from "./cart";
import type { Locale } from "./types";

const CART_CREATE = `
  mutation Checkout($lines: [CartLineInput!]!, $language: LanguageCode!) @inContext(country: MA, language: $language) {
    cartCreate(input: { lines: $lines, buyerIdentity: { countryCode: MA } }) {
      cart { checkoutUrl }
      userErrors { message }
    }
  }`;

export class CheckoutError extends Error {}

export async function createCheckout(lines: CartLine[], locale: Locale, buyerIp?: string): Promise<string> {
  // Each line must match a real variant: the browser only says handle + colour + size.
  const merchandise = await Promise.all(
    lines.map(async (line) => {
      const product = await getProduct(line.handle);
      const variant = product?.variants?.find((v) => v.color === line.color && v.size === line.size);
      if (!variant) throw new CheckoutError(`Unknown cart item: ${line.handle} / ${line.color} / ${line.size}`);
      return { merchandiseId: variant.id, quantity: line.qty };
    }),
  );

  type Result = { cartCreate: { cart: { checkoutUrl: string } | null; userErrors: { message: string }[] } };
  const { cartCreate } = await storefront<Result>(
    CART_CREATE,
    { lines: merchandise, language: locale.toUpperCase() },
    buyerIp,
  );
  if (!cartCreate.cart || cartCreate.userErrors.length) {
    throw new CheckoutError(cartCreate.userErrors.map((e) => e.message).join("; ") || "No cart returned");
  }
  return cartCreate.cart.checkoutUrl;
}
