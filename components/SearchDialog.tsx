"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import type { CardProduct } from "./ProductCard";
import { useDialog } from "./useDialog";
import { CloseIcon, SearchIcon } from "./icons";

export type SearchItem = CardProduct & { titles: string[] };

const MAX_LEN = 100;
const MAX_RESULTS = 8;

// Search drops down from the top as a glass panel: results filter as you type,
// Enter opens the full results page.
export default function SearchDialog({ items }: { items: SearchItem[] }) {
  const t = useTranslations("header");
  const locale = useLocale();
  const router = useRouter();
  const { show, close, dialogProps } = useDialog();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const id = setTimeout(() => setDebounced(query.trim().toLocaleLowerCase()), 150);
    return () => clearTimeout(id);
  }, [query]);

  const matches = debounced
    ? items.filter((i) => i.titles.some((title) => title.toLocaleLowerCase().includes(debounced))).slice(0, MAX_RESULTS)
    : [];

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-controls="site-search"
        className="flex h-12 items-center gap-2 rounded-full px-3 text-brown-900 transition hover:bg-brown-900/10 active:scale-95 md:px-4"
      >
        <SearchIcon />
        <span className="max-md:sr-only text-sm">{t("search")}</span>
      </button>

      <dialog id="site-search" aria-label={t("searchLabel")} {...dialogProps} className="panel panel-top glass p-0">
        <div className="mx-auto max-w-6xl px-4 pt-4 pb-8 md:px-8 md:pt-6">
          <form
            role="search"
            // Without JS this is a plain GET to the search page.
            action={`/${locale}/search`}
            onSubmit={(e) => {
              e.preventDefault();
              const q = query.trim();
              if (q) router.push({ pathname: "/search", query: { q } });
            }}
            className="flex items-center gap-2 border-b border-brown-900/30 focus-within:border-brown-900"
          >
            <label htmlFor="site-search-input" className="sr-only">
              {t("searchLabel")}
            </label>
            <SearchIcon />
            <input
              ref={input}
              id="site-search-input"
              name="q"
              type="search"
              autoFocus
              value={query}
              maxLength={MAX_LEN}
              autoComplete="off"
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="h-14 flex-1 bg-transparent text-xl text-ink outline-none placeholder:text-brown-700 md:text-2xl"
            />
            {/* Our own "Clear" (the browser's built-in × is hidden in CSS): an × here would look like "close". */}
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  input.current?.focus();
                }}
                className="animate-fade h-10 shrink-0 rounded-full px-3 text-sm text-ink underline decoration-1 underline-offset-4 transition hover:bg-brown-900/10"
              >
                {t("clear")}
              </button>
            )}
            <button
              type="button"
              onClick={close}
              aria-label={t("closeSearch")}
              className="grid size-12 place-items-center rounded-full transition hover:bg-brown-900/10 active:scale-95"
            >
              <CloseIcon />
            </button>
          </form>

          <p aria-live="polite" className="mt-4 min-h-6 text-sm text-brown-700">
            {debounced && matches.length === 0 ? t("noResults", { q: query.trim() }) : ""}
          </p>

          {matches.length > 0 && (
            <>
              <ul className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-8">
                {matches.map((m) => (
                  <li key={m.handle}>
                    <Link href={`/products/${m.handle}`} className="group block">
                      <Image
                        src={m.image.src}
                        alt=""
                        width={300}
                        height={400}
                        className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:opacity-85"
                      />
                      <span className="mt-2 block text-sm text-ink">{m.title}</span>
                      <span className="block text-sm text-brown-700 tabular-nums">{m.price}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={{ pathname: "/search", query: { q: query.trim() } }}
                className="mt-6 inline-block text-sm text-ink underline decoration-1 underline-offset-4 hover:text-brown-700"
              >
                {t("seeAll", { q: query.trim() })}
              </Link>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
