"use client";

import { useTranslations } from "next-intl";
import type { Filters } from "@/lib/filters";
import type { ShopOptions } from "./ShopView";

const chip =
  "inline-grid h-10 cursor-pointer place-items-center rounded-full px-4 text-sm ring-1 ring-ink/20 transition hover:ring-ink/60 active:scale-95 has-checked:bg-brown-900 has-checked:text-cream has-checked:ring-brown-900 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink";

// The four checkbox groups. Shared by the desktop sidebar and the phone panel.
export default function FilterGroups({
  options,
  filters,
  toggle,
}: {
  options: ShopOptions;
  filters: Filters;
  toggle: (key: keyof Filters, value: string) => void;
}) {
  const t = useTranslations();

  const box = (key: keyof Filters, value: string) => (
    <input type="checkbox" name={key} value={value} checked={filters[key].includes(value)} onChange={() => toggle(key, value)} className="sr-only" />
  );

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-sm text-brown-700">{t("shop.type")}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {options.type.map((v) => (
            <label key={v} className={chip}>
              {box("type", v)}
              {t(`types.${v}`)}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm text-brown-700">{t("shop.price")}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {options.price.map((v) => (
            <label key={v} className={chip}>
              {box("price", v)}
              {t(`prices.${v}`)}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm text-brown-700">{t("shop.color")}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {options.color.map((c) => (
            <label key={c.hex} className={`${chip} grid-flow-col gap-2 ps-2`}>
              {box("color", c.hex)}
              {/* Swatch colour is product data, not a theme colour. */}
              <span aria-hidden="true" className="size-6 rounded-full ring-1 ring-ink/20" style={{ background: c.hex }} />
              {c.name}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm text-brown-700">{t("shop.size")}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {options.size.map((v) => (
            <label key={v} className={`${chip} min-w-12`}>
              {box("size", v)}
              {v === "One size" ? t("product.oneSize") : v}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
