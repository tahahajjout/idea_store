"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { addToCart } from "@/lib/cart";
import { flyToCart } from "./flyToCart";
import { buttonClass } from "./Button";
import { CheckIcon } from "./icons";

type Color = { name: string; hex: string };
type Status = "idle" | "adding" | "added";

// Native radio groups: arrow keys, focus and screen-reader names come for free.
export default function ProductOptions({
  handle,
  sizes,
  size,
  onSizeChange,
  colors,
  color,
  onColorChange,
  available,
  sizeInStock,
}: {
  handle: string;
  sizes: string[];
  size: string;
  onSizeChange: (size: string) => void;
  colors: Color[];
  color: string;
  onColorChange: (name: string) => void;
  available: boolean; // the selected colour + size
  sizeInStock: (size: string) => boolean; // for the selected colour
}) {
  const t = useTranslations("product");
  const [status, setStatus] = useState<Status>("idle");
  const success = useRef<HTMLDivElement>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "adding") return;
    setStatus("adding");
    await flyToCart();
    // Save the colour code, not its translated name: the same in every language.
    addToCart({ handle, size, color: colors.find((c) => c.name === color)?.hex ?? "" });
    setStatus("added");
    requestAnimationFrame(() => success.current?.focus());
  };

  return (
    <form className="mt-8 space-y-7" onSubmit={onSubmit} onChange={() => status === "added" && setStatus("idle")}>
      {colors.length > 0 && (
        <fieldset>
          <legend className="text-sm">
            {t("color")} · <span className="text-brown-700">{color}</span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {colors.map((c) => (
              <label
                key={c.name}
                title={c.name}
                className="grid size-11 cursor-pointer place-items-center rounded-full ring-ink ring-offset-2 ring-offset-transparent transition hover:scale-105 active:scale-95 has-checked:ring-1 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-ink"
              >
                <input type="radio" name="color" value={c.name} checked={color === c.name} onChange={() => onColorChange(c.name)} className="sr-only" />
                <span className="sr-only">{c.name}</span>
                {/* Swatch colour is product data, not a theme colour. */}
                <span aria-hidden="true" className="size-8 rounded-full ring-1 ring-ink/15" style={{ background: c.hex }} />
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="text-sm">{t("size")}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {sizes.map((s) => (
            <label
              key={s}
              className="grid h-11 min-w-14 cursor-pointer place-items-center rounded-lg px-4 text-sm whitespace-nowrap ring-1 ring-ink/20 transition hover:ring-ink/60 active:scale-95 has-checked:bg-brown-900 has-checked:text-cream has-checked:ring-brown-900 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink has-disabled:cursor-not-allowed has-disabled:text-ink/55 has-disabled:line-through has-disabled:ring-ink/15 has-disabled:hover:ring-ink/15 has-disabled:active:scale-100"
            >
              {/* A sold-out size is never shown as chosen. */}
              <input type="radio" name="size" value={s} checked={size === s && sizeInStock(s)} onChange={() => onSizeChange(s)} disabled={!sizeInStock(s)} className="sr-only" />
              {s === "One size" ? t("oneSize") : s}
              {!sizeInStock(s) && <span className="sr-only"> ({t("soldOut")})</span>}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <p className="mb-3 flex items-center gap-2 text-sm">
          <span aria-hidden="true" className={available ? "size-2 rounded-full bg-brown-900" : "size-2 rounded-full bg-brown-500"} />
          {available ? t("inStock") : t("soldOut")}
        </p>
        <button
          type="submit"
          disabled={!available || status === "adding"}
          className={`${buttonClass} w-full disabled:cursor-not-allowed ${available ? "disabled:opacity-80" : "disabled:bg-brown-500/40 disabled:text-ink"}`}
        >
          {!available ? (
            t("soldOut")
          ) : status === "adding" ? (
            <span className="inline-flex items-center gap-3">
              {t("adding")}
              <span aria-hidden="true" className="dots inline-flex gap-1">
                <span className="size-1.5 rounded-full bg-current" />
                <span className="size-1.5 rounded-full bg-current" />
                <span className="size-1.5 rounded-full bg-current" />
              </span>
            </span>
          ) : (
            t("addToCart")
          )}
        </button>

        {status === "added" && (
          <div
            ref={success}
            tabIndex={-1}
            role="status"
            className="success-pop mt-4 rounded-2xl bg-brown-900 p-4 text-cream outline-none"
          >
            <p className="flex items-center gap-3 text-base font-medium">
              <span className="grid size-8 place-items-center rounded-full bg-cream text-brown-900">
                <CheckIcon />
              </span>
              {t("addedTitle")}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/cart" className="inline-grid h-11 place-items-center rounded-full bg-cream px-5 text-sm font-medium text-brown-900 transition hover:bg-beige active:scale-95">
                {t("viewCart")}
              </Link>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="inline-grid h-11 place-items-center rounded-full px-5 text-sm ring-1 ring-cream/40 transition hover:bg-cream/10 active:scale-95"
              >
                {t("keepShopping")}
              </button>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
