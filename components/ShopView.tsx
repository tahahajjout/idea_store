"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { emptyFilters, filterCount, filtersToParams, matches, type Filters } from "@/lib/filters";
import type { CardProduct } from "./ProductCard";
import ProductGrid from "./ProductGrid";
import FilterPanel from "./FilterPanel";
import FilterGroups from "./FilterGroups";
import { useDialog } from "./useDialog";
import { CloseIcon, GridIcon } from "./icons";

gsap.registerPlugin(Flip);

export type ShopItem = {
  card: CardProduct;
  variants: Record<string, CardProduct>; // the same card in each colour, keyed by colour code
  price: number;
  colors: string[];
  sizes: string[];
  type: string;
};
export type ShopOptions = { type: string[]; price: string[]; color: { hex: string; name: string }[]; size: string[] };

const DESKTOP = "(min-width: 48rem)";

// Filters apply instantly on the client. The URL follows along (replaceState, no reload),
// so a filtered view can be shared or bookmarked.
// Desktop: the filters open as a sidebar that pushes the grid aside. Phones: a slide-in panel.
// Any change to the grid (filters, sidebar) is animated with GSAP Flip: cards glide from their
// old place to the new one (transform only) and new cards fade in.
export default function ShopView({ items, options, initial }: { items: ShopItem[]; options: ShopOptions; initial: Filters }) {
  const t = useTranslations();
  const [filters, setFilters] = useState(initial);
  const [sidebar, setSidebar] = useState(false);
  const [dense, setDense] = useState(false);
  const { show, close, dialogProps } = useDialog();
  const flipState = useRef<Flip.FlipState | null>(null);

  // Remember where every card is just before a change...
  const capture = () => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) flipState.current = Flip.getState("[data-flip-id]");
  };
  // ...and animate them to where they end up once React has rendered the change.
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    Flip.from(state, {
      targets: "[data-flip-id]",
      duration: 0.6,
      ease: "power3.inOut",
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" }),
    });
  }, [filters, sidebar, dense]);

  const update = (next: Filters) => {
    capture();
    setFilters(next);
    const query = filtersToParams(next).toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };
  const toggle = (key: keyof Filters, value: string) =>
    update({ ...filters, [key]: filters[key].includes(value) ? filters[key].filter((v) => v !== value) : [...filters[key], value] });

  const openFilters = () => {
    if (!matchMedia(DESKTOP).matches) return show();
    capture();
    setSidebar((open) => !open);
  };

  const visible = items.filter((i) => matches(i, filters));
  const active = filterCount(filters);

  const labelOf = (key: keyof Filters, value: string) =>
    key === "type" ? t(`types.${value}`)
    : key === "price" ? t(`prices.${value}`)
    : key === "color" ? (options.color.find((c) => c.hex === value)?.name ?? value)
    : value === "One size" ? t("product.oneSize") : value;

  return (
    <>
      {/* One fixed-height row (chips scroll sideways, never wrap), layered above the grid:
          its height never changes, so cards gliding with Flip can't slide over it. */}
      <div className="relative z-10 mt-8 flex h-11 items-center gap-2 px-1">
        <button
          type="button"
          onClick={openFilters}
          aria-expanded={sidebar}
          aria-controls="shop-filters-sidebar"
          className="glass inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-medium transition hover:bg-cream active:scale-95"
        >
          {t("shop.filters")}
          {active > 0 && (
            <span className="grid min-w-5 place-items-center rounded-full bg-brown-900 px-1.5 text-xs leading-5 text-cream tabular-nums">{active}</span>
          )}
        </button>

        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto" data-lenis-prevent>
          {(["type", "price", "color", "size"] as const).flatMap((key) =>
          filters[key].map((value) => (
            <button
              key={`${key}-${value}`}
              type="button"
              onClick={() => toggle(key, value)}
              aria-label={t("shop.remove", { label: labelOf(key, value) })}
              className="glass animate-fade inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full ps-3 pe-2 text-xs whitespace-nowrap transition hover:bg-cream active:scale-95"
            >
              {labelOf(key, value)}
              <span className="scale-75">
                <CloseIcon />
              </span>
            </button>
          )),
        )}
        {active > 0 && (
          <button type="button" onClick={() => update(emptyFilters())} className="h-9 shrink-0 px-2 text-sm whitespace-nowrap text-fg underline decoration-1 underline-offset-4">
            {t("shop.clear")}
          </button>
        )}
        </div>

        <p className="shrink-0 text-sm whitespace-nowrap text-fg tabular-nums" aria-live="polite">
          {t("shop.count", { count: visible.length })}
        </p>

        <button
          type="button"
          onClick={() => {
            capture();
            setDense((d) => !d);
          }}
          aria-pressed={dense}
          aria-label={t("shop.dense")}
          className="glass grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-cream active:scale-95"
        >
          <GridIcon cols={dense ? 2 : 3} />
        </button>
      </div>

      <div className="mt-8 md:flex md:items-start md:gap-6">
        {sidebar && (
          <aside
            id="shop-filters-sidebar"
            aria-label={t("shop.filters")}
            className="glass sidebar-in sticky top-28 hidden max-h-[calc(100svh-8rem)] w-72 shrink-0 overflow-y-auto rounded-3xl p-6 md:block"
            data-lenis-prevent
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-medium tracking-tight">{t("shop.filters")}</h2>
              <button type="button" onClick={openFilters} aria-label={t("shop.closeFilters")} className="grid size-10 place-items-center rounded-full transition hover:bg-brown-900/10 active:scale-95">
                <CloseIcon />
              </button>
            </div>
            <FilterGroups options={options} filters={filters} toggle={toggle} />
          </aside>
        )}

        <div className="min-w-0 flex-1">
          {visible.length > 0 ? (
            <ProductGrid products={visible.map((i) => cardFor(i, filters.color))} flip dense={dense} />
          ) : (
            <p className="glass animate-fade rounded-3xl p-6 text-base">{t("shop.empty")}</p>
          )}
        </div>
      </div>

      <FilterPanel
        dialogProps={dialogProps}
        close={close}
        options={options}
        filters={filters}
        toggle={toggle}
        clear={() => update(emptyFilters())}
        resultCount={visible.length}
      />
    </>
  );
}

// When filtering by colour, show each product in the first chosen colour it comes in.
function cardFor(item: ShopItem, colors: string[]) {
  const hex = colors.find((c) => item.variants[c]);
  return hex ? item.variants[hex] : item.card;
}
