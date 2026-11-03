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
