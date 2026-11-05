"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { CardProduct } from "./ProductCard";
import { ArrowIcon } from "./icons";

const AUTOPLAY_MS = 5000;
const SWIPE_PX = 40;

// Desktop hero: the newest products stand on a 3D wheel that turns one card at a time.
// Sizes are pure CSS (card width follows the viewport, the wheel's radius follows the card),
// so it stays right on resize. GSAP only rotates the ring (transform), and each card's
// darkening follows how far it has turned away, set directly on the elements (no React state per frame).
// Arrows, keys, drag/swipe or a click on a side card turn it; the front card opens its product page.
export default function HeroRoulette({ products }: { products: CardProduct[] }) {
  const t = useTranslations("home");
  const rtl = useLocale() === "ar";
  const ring = useRef<HTMLDivElement>(null);
  const step = useRef(0); // turns taken so far; keeps the wheel going one way
  const dragStart = useRef<number | null>(null);
  const [index, setIndex] = useState(0); // product at the front
  const [paused, setPaused] = useState(false);

  const count = products.length;
  const angle = 360 / count;
  const dir = rtl ? -1 : 1; // RTL: the wheel turns the other way
  // Radius that just fits `count` cards round the wheel, as a multiple of the card width.
  // Rounded: Math.tan can differ in the last digit between server and browser (hydration mismatch).
  const radiusFactor = Math.round((0.5 / Math.tan(Math.PI / count)) * 1e4) / 1e4;

  // Cards turned away get darker; the front one stays clear.
  const shade = (rotation: number) => {
    ring.current?.querySelectorAll<HTMLElement>("[data-shade]").forEach((el, i) => {
      const facing = Math.cos(((dir * i * angle + rotation) * Math.PI) / 180); // 1 front … -1 back
      el.style.opacity = String(Math.min(0.85, (1 - facing) * 0.6));
    });
  };

  // Re-apply after every render, from wherever the wheel currently is.
  useLayoutEffect(() => shade(Number(gsap.getProperty(ring.current, "rotationY")) || 0));

  const spin = (by: number) => {
    if (!by) return;
    step.current += by;
    setIndex(((step.current % count) + count) % count);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(ring.current, {
      rotationY: -dir * step.current * angle,
      duration: reduce ? 0 : 1.2,
      ease: "power3.inOut",
      overwrite: true,
      onUpdate: () => shade(Number(gsap.getProperty(ring.current, "rotationY"))),
    });
  };

  // Shortest way round to a given card.
  const spinTo = (i: number) => {
    let d = (i - index + count) % count;
    if (d > count / 2) d -= count;
    spin(d);
  };

  // A turn every AUTOPLAY_MS; restarting on each turn gives a full wait after arrows/drag too.
  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const el = ring.current;
      const visible = el && el.offsetParent !== null && el.getBoundingClientRect().bottom > 0;
      if (visible && !document.hidden) spin(1);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
    // spin only reads refs and props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, index]);

  const forward = rtl ? -1 : 1; // which way "next" is on screen
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") spin(forward);
    else if (e.key === "ArrowLeft") spin(-forward);
    else return;
    e.preventDefault();
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (dragStart.current === null) return;
    const dx = e.clientX - dragStart.current;
    dragStart.current = null;
    if (Math.abs(dx) >= SWIPE_PX) spin(dx < 0 ? forward : -forward);
  };

  const front = products[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-labelledby="hero-title"
      onFocus={() => setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
      onKeyDown={onKeyDown}
      className="relative flex min-h-[40rem] flex-col items-center justify-center overflow-hidden pt-28 pb-10 text-fg [--card-w:min(clamp(18rem,24vw,24rem),calc((100svh-23rem)*0.75))] md:h-[100svh]"
    >
      <div className="relative flex w-full items-center justify-center">
        <RoundButton label={t("previous")} onClick={() => spin(-forward)} back className="absolute start-[8vw] z-10" />

        {/* Stage: perspective + pushes the wheel back by its radius so the front card is life-size. */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onPointerDown={(e) => (dragStart.current = e.clientX)}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (dragStart.current = null)}
          className="grid aspect-[3/4] w-[var(--card-w)] cursor-grab touch-pan-y place-items-center select-none [perspective:1800px] active:cursor-grabbing"
        >
          <div
            className="size-full [transform-style:preserve-3d]"
            style={{ transform: `translateZ(calc(var(--card-w) * ${-radiusFactor} - 3rem))` }}
          >
            <div ref={ring} className="relative size-full [transform-style:preserve-3d]">
              {products.map((p, i) => {
                const isFront = i === index;
                return (
                  <Link
                    key={p.handle}
                    href={`/products/${p.handle}`}
                    draggable={false}
                    tabIndex={isFront ? 0 : -1}
                    aria-hidden={!isFront}
                    onClick={(e) => {
                      if (isFront) return;
                      e.preventDefault(); // a side card turns the wheel instead of navigating
                      spinTo(i);
                    }}
                    className="absolute inset-0 overflow-hidden rounded-[1.75rem] [backface-visibility:hidden]"
                    style={{
                      transform: `rotateY(${dir * i * angle}deg) translateZ(calc(var(--card-w) * ${radiusFactor} + 3rem))`,
                    }}
                  >
                    <span aria-hidden="true" className="skeleton absolute inset-0" />
                    <Image
                      src={p.image.src}
                      alt={p.image.alt}
                      fill
                      draggable={false}
                      priority={i === 0}
                      sizes="(min-width: 1600px) 384px, 24vw"
                      className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                    {/* Darkens as the card turns away (see shade()). */}
                    <span data-shade aria-hidden="true" className="absolute inset-0 bg-brown-900" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        <RoundButton label={t("next")} onClick={() => spin(forward)} className="absolute end-[8vw] z-10" />
      </div>

      {/* The front product, in words, with its action and the time left before the next turn. */}
      <div className="mt-8 flex flex-col items-center text-center">
        <div key={front.handle} className="animate-fade flex flex-col items-center" aria-live="polite">
          <p className="text-5xl font-medium tracking-[-0.03em]">{front.title}</p>
          <p className="mt-2 text-lg tabular-nums opacity-80">{front.price}</p>
        </div>
        <Link
          href={`/products/${front.handle}`}
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-cream px-6 text-base font-medium text-brown-900 transition hover:bg-beige active:scale-95"
        >
          {t("view")}
          <ArrowIcon />
        </Link>
        <div className="mt-6 flex items-center gap-3 text-sm tabular-nums opacity-80">
          <span>{t("slideOf", { current: index + 1, total: count })}</span>
          <span aria-hidden="true" className="relative block h-px w-24 overflow-hidden bg-current/25">
            <span
              key={index}
              className="roulette-progress absolute inset-0 origin-left bg-current rtl:origin-right"
              style={{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: paused ? "paused" : "running" }}
            />
          </span>
        </div>
      </div>
    </section>
  );
}

function RoundButton({ label, onClick, back, className }: { label: string; onClick: () => void; back?: boolean; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`glass grid size-16 place-items-center rounded-full transition hover:scale-105 hover:bg-cream active:scale-95 ${className ?? ""}`}
    >
      <ArrowIcon back={back} />
    </button>
  );
}
