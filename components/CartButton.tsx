"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCart } from "./useCart";
import { BagIcon } from "./icons";

// Header link to the cart. id="cart-button" is the landing spot of the add-to-cart animation.
export default function CartButton() {
  const t = useTranslations("cart");
  const { count } = useCart();
  return (
    <Link
      id="cart-button"
      href="/cart"
      aria-label={t("open", { count })}
      className="relative grid size-12 place-items-center rounded-full text-brown-900 transition hover:bg-brown-900/10 active:scale-95"
    >
      <BagIcon />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute end-1 top-1 grid min-w-5 place-items-center rounded-full bg-brown-900 px-1 text-[11px] leading-5 font-medium text-cream tabular-nums"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
