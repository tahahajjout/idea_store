"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { locales } from "@/lib/types";
import { useDialog } from "./useDialog";
import { useSwipeToClose } from "./useSwipeToClose";
import { CloseIcon, MenuIcon } from "./icons";

export default function SiteMenu() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const { open, show, close, dialogProps } = useDialog();
  const swipe = useSwipeToClose(close);

  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/shop", label: t("nav.shop") },
    { href: "/contact", label: t("nav.contact") },
    { href: "/support", label: t("nav.support") },
    { href: "/cart", label: t("nav.cart") },
  ] as const;

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={t("header.openMenu")}
        className="grid size-12 place-items-center justify-self-start rounded-full text-brown-900 transition hover:bg-brown-900/10 active:scale-95"
      >
        <MenuIcon />
      </button>

      <dialog
        id="site-menu"
        aria-label={t("nav.label")}
        {...dialogProps}
        {...swipe}
        className="panel panel-side glass w-[min(24rem,88vw)] touch-pan-y p-0"
      >
        <div className="flex h-full flex-col px-4 pt-2 pb-8 md:px-8">
          <button
            type="button"
            onClick={close}
            aria-label={t("header.closeMenu")}
            className="mt-2 grid size-12 place-items-center rounded-full transition hover:bg-brown-900/10 active:scale-95"
          >
            <CloseIcon />
          </button>

          <nav aria-label={t("nav.label")} className="mt-12 px-2">
            <ul className="space-y-2">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={pathname === l.href ? "page" : undefined}
                    className="inline-block py-1 text-4xl font-medium tracking-tight text-brown-900 transition hover:translate-x-1 hover:text-brown-700 aria-[current=page]:underline aria-[current=page]:decoration-1 aria-[current=page]:underline-offset-8 rtl:hover:-translate-x-1"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto px-2">
            <p id="lang-label" className="text-sm text-brown-700">
              {t("nav.language")}
            </p>
            <ul aria-labelledby="lang-label" className="mt-3 flex gap-2">
              {locales.map((l) => (
                <li key={l}>
                  <Link
                    href={pathname}
                    locale={l}
                    lang={l}
                    aria-current={l === locale ? "true" : undefined}
                    className="grid h-11 min-w-14 place-items-center rounded-full px-4 text-sm font-medium uppercase ring-1 ring-brown-900/25 transition hover:bg-brown-900/10 active:scale-95 aria-[current=true]:bg-brown-900 aria-[current=true]:text-cream aria-[current=true]:ring-brown-900"
                  >
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </dialog>
    </>
  );
}
