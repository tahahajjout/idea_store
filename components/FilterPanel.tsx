"use client";

import { useTranslations } from "next-intl";
import type { Filters } from "@/lib/filters";
import type { ShopOptions } from "./ShopView";
import type { useDialog } from "./useDialog";
import FilterGroups from "./FilterGroups";
import { buttonClass } from "./Button";
import { CloseIcon } from "./icons";

type Props = {
  dialogProps: ReturnType<typeof useDialog>["dialogProps"];
  close: () => void;
  options: ShopOptions;
  filters: Filters;
  toggle: (key: keyof Filters, value: string) => void;
  clear: () => void;
  resultCount: number;
};

// Phones only: no room to push the grid aside, so the filters slide in over it.
export default function FilterPanel({ dialogProps, close, options, filters, toggle, clear, resultCount }: Props) {
  const t = useTranslations();
  return (
    <dialog id="shop-filters-panel" aria-label={t("shop.filters")} {...dialogProps} className="panel panel-end glass w-[min(26rem,92vw)] p-0">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-6 pt-4">
          <h2 className="text-2xl font-medium tracking-tight">{t("shop.filters")}</h2>
          <button type="button" onClick={close} aria-label={t("shop.closeFilters")} className="grid size-12 place-items-center rounded-full transition hover:bg-brown-900/10 active:scale-95">
            <CloseIcon />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6" data-lenis-prevent>
          <FilterGroups options={options} filters={filters} toggle={toggle} />
        </div>
        <div className="flex items-center gap-3 border-t border-ink/10 px-6 py-4">
          <button type="button" onClick={clear} className="h-13 px-2 text-sm underline decoration-1 underline-offset-4 hover:text-brown-700">
            {t("shop.clear")}
          </button>
          <button type="button" onClick={close} className={`${buttonClass} flex-1`}>
            {t("shop.show", { count: resultCount })}
          </button>
        </div>
      </div>
    </dialog>
  );
}
