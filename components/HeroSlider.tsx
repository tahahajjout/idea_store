"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { CardProduct } from "./ProductCard";
import ProductImage from "./ProductImage";
import { ArrowIcon } from "./icons";

const AUTOPLAY_MS = 6000;

// Full-screen slides of the newest products. Native scroll-snap does the swiping;
// arrows, keys and autoplay just scroll the track one screen at a time.
export default function HeroSlider({ products }: { products: CardProduct[] }) {
  const t = useTranslations("home");
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = products.length;

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = (i + count) % count;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollTo({ left: next * el.clientWidth * (rtl ? -1 : 1), behavior: "smooth" });
  };

  // scrollLeft is negative in RTL, so take its size.
  const onScroll = () => {
    const el = track.current;
    if (el) setIndex(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
  };

  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const el = track.current;
      // Skip when hidden (desktop shows the roulette instead) or scrolled away.
      const onScreen = el && el.offsetParent !== null && el.getBoundingClientRect().bottom > 0;
      if (onScreen && !document.hidden) goTo(index + 1);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
    // goTo only reads refs; re-arming on index keeps a full interval after each slide.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, index]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const rtl = document.documentElement.dir === "rtl";
    if (e.key === "ArrowRight") goTo(index + (rtl ? -1 : 1));
    else if (e.key === "ArrowLeft") goTo(index + (rtl ? 1 : -1));
    else return;
    e.preventDefault();
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-labelledby="hero-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
      onKeyDown={onKeyDown}
      className="relative h-[100svh] min-h-[32rem]"
    >

      <ul ref={track} onScroll={onScroll} className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
        {products.map((p, i) => (
          <li
            key={p.handle}
            role="group"
            aria-roledescription="slide"
            aria-label={t("slideOf", { current: i + 1, total: count })}
            className="relative h-full w-full shrink-0 snap-start"
          >
            <span aria-hidden="true" className="skeleton absolute inset-0 md:hidden" />
            <ProductImage handle={p.handle}>
              <Image
                src={p.image.src}
                alt={p.image.alt}
                fill
                priority={i === 0}
                sizes="(min-width: 768px) 50vw, 100vw"
                // Portrait photos: fill the phone screen; on wide screens sit whole on the brown field.
                className="object-cover md:object-contain md:pt-24 md:pb-8"
              />
            </ProductImage>
            <div className="animate-rise absolute inset-x-3 bottom-20 md:inset-x-auto md:start-8 md:bottom-12 md:w-[22rem]" style={{ animationDelay: "150ms" }}>
              <Link href={`/products/${p.handle}`} className="glass-dark group flex items-end justify-between gap-6 rounded-2xl p-5 transition hover:bg-brown-900/60 active:scale-[0.99]">
                <span>
                  <span className="block text-3xl leading-tight font-medium tracking-tight md:text-4xl">{p.title}</span>
                  <span className="mt-1 block text-base tabular-nums">{p.price}</span>
                </span>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-cream text-brown-900 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                  <ArrowIcon />
                  <span className="sr-only">{t("view")}</span>
                </span>
              </Link>
            </div>
          </li>
        ))}
      </ul>

      <div className="glass absolute end-3 bottom-4 flex items-center gap-1 rounded-full p-1 md:end-8 md:bottom-12">
        <button type="button" onClick={() => goTo(index - 1)} aria-label={t("previous")} className="grid size-11 place-items-center rounded-full transition hover:bg-brown-900/10 active:scale-95">
          <ArrowIcon back />
        </button>
        <span className="min-w-12 text-center text-sm tabular-nums" aria-live="polite">
          {t("slideOf", { current: index + 1, total: count })}
        </span>
        <button type="button" onClick={() => goTo(index + 1)} aria-label={t("next")} className="grid size-11 place-items-center rounded-full transition hover:bg-brown-900/10 active:scale-95">
          <ArrowIcon />
        </button>
      </div>
    </section>
  );
}
