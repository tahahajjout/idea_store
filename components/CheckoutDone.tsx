"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { finishCheckout } from "@/lib/cart";
import { CheckIcon, CloseIcon } from "./icons";

const SHOW_MS = 8000;

// Back from Shopify's thank-you page (?checkout=done): empty the cart and say thank you.
export default function CheckoutDone() {
  const t = useTranslations("cart");
  const [show, setShow] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("checkout") !== "done") return;
    url.searchParams.delete("checkout");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    if (!finishCheckout()) return;
    // Shown from the URL check above, which only exists in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShow(true);
    const id = setTimeout(() => setShow(false), SHOW_MS);
    return () => clearTimeout(id);
  }, []);

  if (!show) return null;
  return (
    <div role="status" className="glass success-pop fixed inset-x-3 bottom-4 z-50 mx-auto flex max-w-md items-start gap-3 rounded-3xl p-5 md:bottom-8">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brown-900 text-cream">
        <CheckIcon />
      </span>
      <div className="flex-1">
        <p className="font-medium">{t("orderPlaced")}</p>
        <p className="mt-1 text-sm text-brown-700">{t("orderPlacedBody")}</p>
      </div>
      <button type="button" onClick={() => setShow(false)} aria-label={t("dismiss")} className="grid size-9 place-items-center rounded-full transition hover:bg-brown-900/10">
        <CloseIcon />
      </button>
    </div>
  );
}
