"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { setQty } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { MAX_QTY } from "@/lib/validation";
import type { Locale } from "@/lib/types";
import { useCart } from "./useCart";
import { buttonClass } from "./Button";

export type CartProduct = { title: string; price: number; image: string; available: boolean };

export default function CartView({ products }: { products: Record<string, CartProduct> }) {
  const t = useTranslations("cart");
  const tp = useTranslations("product");
  const locale = useLocale() as Locale;
  const { lines } = useCart();
  const [note, setNote] = useState(false);

  // Lines whose product no longer exists are skipped.
  const rows = lines.flatMap((l) => (products[l.handle] ? [{ ...l, product: products[l.handle] }] : []));
  const count = rows.reduce((n, r) => n + r.qty, 0);
  const subtotal = rows.reduce((sum, r) => sum + r.qty * r.product.price, 0);

  if (rows.length === 0) {
    return (
      <div className="animate-rise mt-8">
        <p className="text-lg text-fg">{t("empty")}</p>
        <Link href="/" className={`${buttonClass} mt-6`}>
          {t("browse")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-8 md:grid-cols-12">
      <ul className="space-y-3 md:col-span-7">
        {rows.map((r) => {
          const key = { handle: r.handle, size: r.size, color: r.color };
          return (
            <li key={`${r.handle}-${r.size}-${r.color}`} className="glass animate-rise flex gap-4 rounded-3xl p-3 md:p-4">
              <Link href={`/products/${r.handle}`} className="shrink-0">
                <Image src={r.product.image} alt="" width={240} height={320} className="aspect-[3/4] w-24 rounded-2xl object-cover md:w-28" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/products/${r.handle}`} className="text-lg font-medium tracking-tight hover:underline hover:underline-offset-4">
                    {r.product.title}
                  </Link>
                  <p className="shrink-0 tabular-nums">{formatPrice(r.qty * r.product.price, locale)}</p>
                </div>
                <p className="mt-1 text-sm text-brown-700">
                  {t("size")}: {r.size === "One size" ? tp("oneSize") : r.size}
                  {r.color && ` · ${t("color")}: ${r.color}`}
                </p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                  <div role="group" aria-label={`${t("qty")}, ${r.product.title}`} className="flex items-center rounded-full ring-1 ring-ink/20">
                    <QtyButton label={t("decrease")} onClick={() => setQty(key, r.qty - 1)}>−</QtyButton>
                    <span className="min-w-8 text-center text-sm tabular-nums" aria-live="polite">
                      {r.qty}
                    </span>
                    <QtyButton label={t("increase")} onClick={() => setQty(key, r.qty + 1)} disabled={r.qty >= MAX_QTY}>
                      +
                    </QtyButton>
                  </div>
                  <button type="button" onClick={() => setQty(key, 0)} className="text-sm underline decoration-1 underline-offset-4 hover:text-brown-700">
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
        {/* Demo: no payment. Later this goes to the Shopify checkout URL of the cart. */}
        <button type="button" onClick={() => setNote(true)} className={`${buttonClass} mt-6 w-full`}>
          {t("checkout")}
        </button>
        <p role="status" className="mt-3 min-h-5 text-sm">
          {note ? t("checkoutDemo") : ""}
        </p>
      </aside>
    </div>
  );
}

function QtyButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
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
