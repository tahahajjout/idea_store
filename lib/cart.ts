// The only file that reads/writes the cart.
// Demo: kept in localStorage. Later: Shopify Storefront Cart API (cartCreate / cartLinesAdd),
// with only the cart id stored in the browser.
import { z } from "zod";
import { cartLineSchema, MAX_QTY } from "./validation";

export type CartLine = z.infer<typeof cartLineSchema>;

const KEY = "idea-cart";
const EVENT = "idea-cart-change";
const MAX_LINES = 50;

const sameLine = (a: CartLine, b: Omit<CartLine, "qty">) =>
  a.handle === b.handle && a.size === b.size && a.color === b.color;

// Snapshot for useSyncExternalStore: the raw string is stable between changes.
export const getCartSnapshot = () => {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
};
export const getServerCartSnapshot = () => "[]";

export function subscribeCart(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange); // other tabs
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

// Invalid or tampered entries are dropped.
export function parseCart(raw: string): CartLine[] {
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.flatMap((item) => {
      const parsed = cartLineSchema.safeParse(item);
      return parsed.success ? [parsed.data] : [];
    });
  } catch {
    return [];
  }
}

function write(lines: CartLine[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines.slice(0, MAX_LINES)));
  } catch {
    // Storage full or blocked: nothing to save to in this browser.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function addToCart(line: Omit<CartLine, "qty">) {
  const lines = parseCart(getCartSnapshot());
  const existing = lines.find((l) => sameLine(l, line));
  if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + 1);
  else lines.unshift({ ...line, qty: 1 });
  write(lines);
}

export function setQty(line: Omit<CartLine, "qty">, qty: number) {
  const lines = parseCart(getCartSnapshot());
  write(
    qty < 1
      ? lines.filter((l) => !sameLine(l, line))
      : lines.map((l) => (sameLine(l, line) ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
  );
}

// After a Shopify order: the visitor comes back with ?checkout=done (see shopify/theme-redirect.liquid).
// Only a browser that really started a checkout empties its cart, so a shared link can't clear anyone's.
const CHECKOUT_FLAG = "idea-checkout-started";

export function markCheckoutStarted() {
  try {
    localStorage.setItem(CHECKOUT_FLAG, String(Date.now()));
  } catch {
    // Storage blocked: the cart simply won't auto-empty after the order.
  }
}

// Returns true when the cart was emptied because an order was just completed.
export function finishCheckout(): boolean {
  try {
    if (!localStorage.getItem(CHECKOUT_FLAG)) return false;
    localStorage.removeItem(CHECKOUT_FLAG);
  } catch {
    return false;
  }
  write([]);
  return true;
}
