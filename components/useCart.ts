"use client";

import { useMemo, useSyncExternalStore } from "react";
import { getCartSnapshot, getServerCartSnapshot, parseCart, subscribeCart } from "@/lib/cart";

// Live cart lines; every component using this re-renders when the cart changes (any tab).
export function useCart() {
  const raw = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);
  const lines = useMemo(() => parseCart(raw), [raw]);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  return { lines, count };
}
