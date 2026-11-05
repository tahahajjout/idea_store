"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useTranslations } from "next-intl";
import ProductCard, { type CardProduct } from "./ProductCard";
import SplitHeading from "./SplitHeading";
import { ArrowIcon } from "./icons";

// "You may also like" on the product page: a row of product cards.
// Native scroll-snap does the swiping on phones; the arrows move one screenful of cards at a time.
export default function ProductRail({ products }: { products: CardProduct[] }) {
  const t = useTranslations("product");
  const track = useRef<HTMLUListElement>(null);
  const motion = useRef<gsap.core.Timeline | null>(null);
  if (products.length === 0) return null;

  // Arrow: glide to the next/previous set of cards (always landing on a card edge), while the
  // cards lean against the motion and spring back upright when it stops. Transform + scroll only.
  const scroll = (direction: 1 | -1) => {
    const el = track.current;
    if (!el || !el.children.length) return;
    const cards = [...el.children] as HTMLElement[];
    const rtl = getComputedStyle(el).direction === "rtl";
    const pad = parseFloat(getComputedStyle(el).scrollPaddingInlineStart) || 0;
    const box = el.getBoundingClientRect();
    // Distance from the track's inline start (after padding) to a card's start edge, in either direction.
    const offset = (card: HTMLElement) => {
      const r = card.getBoundingClientRect();
      return rtl ? box.right - pad - r.right : r.left - (box.left + pad);
    };

    const first = Math.max(0, cards.findIndex((c) => offset(c) > -2));
    const step = cards.length > 1 ? Math.abs(offset(cards[1]) - offset(cards[0])) : el.clientWidth;
    const perView = Math.max(1, Math.floor((el.clientWidth - pad) / step));
    const target = cards[Math.min(cards.length - 1, Math.max(0, first + direction * perView))];
    const from = el.scrollLeft;
    // Stay within what the row can actually scroll (RTL scrolls in negative values), so the glide
    // runs its full course instead of hitting the end early.
    const max = el.scrollWidth - el.clientWidth;
    const raw = from + (rtl ? -1 : 1) * offset(target);
    const to = rtl ? Math.min(0, Math.max(-max, raw)) : Math.max(0, Math.min(max, raw));
    if (Math.abs(to - from) < 1) return;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.scrollLeft = to;
      return;
    }

    motion.current?.progress(1); // finish any glide still running before starting the next
    const lean = Math.sign(to - from) * 5; // degrees; the tops trail behind the movement
    const position = { left: from };
    el.style.scrollSnapType = "none"; // snapping would fight the animated scroll
    motion.current = gsap
      .timeline({ onComplete: () => (el.style.scrollSnapType = "") })
      .to(position, { left: to, duration: 0.9, ease: "power3.inOut", onUpdate: () => void (el.scrollLeft = position.left) }, 0)
      .to(cards, { skewX: lean, scale: 0.96, transformOrigin: "50% 100%", duration: 0.35, ease: "power2.out", stagger: 0.03 }, 0)
      .to(cards, { skewX: 0, scale: 1, duration: 0.9, ease: "elastic.out(1, 0.55)", stagger: 0.03 }, 0.5);
  };

  return (
    <section aria-labelledby="similar-title" className="pt-24 text-fg md:pt-36">
      <div className="flex items-end justify-between gap-4 px-3 md:px-6">
        <SplitHeading id="similar-title" className="text-3xl font-medium tracking-tight md:text-5xl">
          {t("similar")}
        </SplitHeading>
        <div className="hidden shrink-0 gap-2 md:flex">
          <RailButton label={t("railPrev")} onClick={() => scroll(-1)} back />
          <RailButton label={t("railNext")} onClick={() => scroll(1)} />
        </div>
      </div>

      <ul
        ref={track}
        className="no-scrollbar mt-8 flex snap-x snap-mandatory scroll-px-3 gap-3 overflow-x-auto px-3 pb-2 md:scroll-px-6 md:gap-4 md:px-6"
      >
        {products.map((p) => (
          <li key={p.handle} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%] xl:w-[18%]">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function RailButton({ label, onClick, back }: { label: string; onClick: () => void; back?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="glass grid size-12 place-items-center rounded-full transition hover:scale-105 hover:bg-cream active:scale-95"
    >
      <ArrowIcon back={back} />
    </button>
  );
}
