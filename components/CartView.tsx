"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { markCheckoutStarted, setQty } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { MAX_QTY } from "@/lib/validation";
import type { Locale } from "@/lib/types";
import { useCart } from "./useCart";
import { buttonClass, pageButtonClass } from "./Button";

gsap.registerPlugin(Flip);

export type CartProduct = {
  title: string;
  price: number;
  image: string;
  available: boolean;
  colors: Record<string, { name: string; image: string }>; // keyed by colour code
  variantPrices: Record<string, number>; // keyed by "colourCode|size"
  inStock: string[]; // "colourCode|size" of variants in stock; empty for demo data (no variants)
};

export default function CartView({ products }: { products: Record<string, CartProduct> }) {
  const t = useTranslations("cart");
  const tp = useTranslations("product");
  const locale = useLocale() as Locale;
  const { lines } = useCart();
  const list = useRef<HTMLUListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  // Removing a line: it slides out and fades, then the lines below glide up into the gap (Flip).
  const remove = (key: { handle: string; size: string; color: string }, item: HTMLElement) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setQty(key, 0);
    const dir = document.documentElement.dir === "rtl" ? -1 : 1;
    gsap.to(item, {
      x: 80 * dir,
      opacity: 0,
      scale: 0.96,
      duration: 0.35,
      ease: "power2.in",
      onComplete: () => {
        flipState.current = list.current ? Flip.getState(list.current.children) : null;
        setQty(key, 0);
      },
    });
  };
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state || !list.current) return;
    flipState.current = null;
    Flip.from(state, { targets: list.current.children, duration: 0.45, ease: "power3.inOut" });
  }, [lines]);
  const [checkout, setCheckout] = useState<"idle" | "loading" | "demo" | "error">("idle");

  // The server turns this cart into a Shopify cart and answers with its checkout page.
  const goToCheckout = async () => {
    setCheckout("loading");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, lines: buyable.map(({ handle, size, color, qty }) => ({ handle, size, color, qty })) }),
      });
      if (res.status === 501) return setCheckout("demo"); // no Shopify keys: demo mode
      const data: { url?: string } = await res.json();
      if (!res.ok || !data.url?.startsWith("https://")) throw new Error();
      markCheckoutStarted();
      window.location.assign(data.url);
    } catch {
      setCheckout("error");
    }
  };

  const unitPrice = (r: { color: string; size: string; product: CartProduct }) =>
    r.product.variantPrices[`${r.color}|${r.size}`] ?? r.product.price;

  // Lines whose product no longer exists are skipped. Lines that sold out since they were added
  // stay visible (marked sold out) but are left out of the total and the checkout.
  const rows = lines.flatMap((l) => {
    const product = products[l.handle];
    if (!product) return [];
    const sellable = product.available && (product.inStock.length === 0 || product.inStock.includes(`${l.color}|${l.size}`));
    return [{ ...l, product, sellable }];
  });
  const buyable = rows.filter((r) => r.sellable);
  const count = buyable.reduce((n, r) => n + r.qty, 0);
  const subtotal = buyable.reduce((sum, r) => sum + r.qty * unitPrice(r), 0);

  if (rows.length === 0) {
    return (
      <div className="animate-rise mt-8">
        <p className="text-lg text-fg">{t("empty")}</p>
        <Link href="/" className={`${pageButtonClass} mt-6`}>
          {t("browse")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-8 md:grid-cols-12">
      <ul ref={list} className="space-y-3 md:col-span-7">
        {rows.map((r) => {
          const key = { handle: r.handle, size: r.size, color: r.color };
          return (
            <li key={`${r.handle}-${r.size}-${r.color}`} className={`glass animate-rise flex gap-4 rounded-3xl p-3 md:p-4 ${r.sellable ? "" : "opacity-60"}`}>
              <Link href={`/products/${r.handle}`} className="shrink-0">
                <Image src={r.product.colors[r.color]?.image ?? r.product.image} alt="" width={240} height={320} className="aspect-[3/4] w-24 rounded-2xl object-cover md:w-28" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/products/${r.handle}`} className="text-lg font-medium tracking-tight hover:underline hover:underline-offset-4">
                    {r.product.title}
                  </Link>
                  <p className="shrink-0 tabular-nums">{r.sellable ? formatPrice(r.qty * unitPrice(r), locale) : tp("soldOut")}</p>
                </div>
                <p className="mt-1 text-sm text-brown-700">
                  {t("size")}: {r.size === "One size" ? tp("oneSize") : r.size}
                  {r.color && ` · ${t("color")}: ${r.product.colors[r.color]?.name ?? r.color}`}
                </p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                  <div role="group" aria-label={`${t("qty")}, ${r.product.title}`} className="flex items-center rounded-full ring-1 ring-ink/20">
                    <QtyButton
                      label={t("decrease")}
                      onClick={(e) => (r.qty > 1 ? setQty(key, r.qty - 1) : remove(key, e.currentTarget.closest("li")!))}
                    >
                      −
                    </QtyButton>
                    <span className="min-w-8 text-center text-sm tabular-nums" aria-live="polite">
                      {r.qty}
                    </span>
                    <QtyButton label={t("increase")} onClick={() => setQty(key, r.qty + 1)} disabled={r.qty >= MAX_QTY}>
                      +
                    </QtyButton>
                  </div>
                  <button type="button" onClick={(e) => remove(key, e.currentTarget.closest("li")!)} className="text-sm underline decoration-1 underline-offset-4 hover:text-brown-700">
                    {t("remove")}
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="glass animate-rise h-fit rounded-3xl p-6 md:sticky md:top-28 md:col-span-5 md:p-8" style={{ animationDelay: "100ms" }}>
        <p className="flex items-baseline justify-between gap-4 text-lg">
          <span>
            {t("subtotal")} <span className="text-sm text-brown-700">({t("items", { count })})</span>
          </span>
          <span className="text-2xl font-medium tabular-nums">{formatPrice(subtotal, locale)}</span>
        </p>
        <p className="mt-2 text-sm text-brown-700">{t("shipping")}</p>
        <button
          type="button"
          onClick={goToCheckout}
          disabled={checkout === "loading" || buyable.length === 0}
          className={`${buttonClass} mt-6 w-full disabled:opacity-60 ${checkout === "loading" ? "cursor-wait" : ""}`}
        >
          {checkout === "loading" ? (
            <span className="inline-flex items-center gap-3">
              {t("redirecting")}
              <span aria-hidden="true" className="dots inline-flex gap-1">
                <span className="size-1.5 rounded-full bg-current" />
                <span className="size-1.5 rounded-full bg-current" />
                <span className="size-1.5 rounded-full bg-current" />
              </span>
            </span>
          ) : (
            t("checkout")
          )}
        </button>
        <p role="status" className="mt-3 min-h-5 text-sm">
          {checkout === "demo" ? t("checkoutDemo") : checkout === "error" ? t("checkoutError") : ""}
        </p>
      </aside>
    </div>
  );
}

function QtyButton({ label, onClick, disabled, children }: { label: string; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-10 place-items-center rounded-full text-lg transition hover:bg-brown-900/10 active:scale-90 disabled:opacity-30"
    >
      {children}
    </button>
  );
}
