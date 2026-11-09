"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import imageLoader from "@/lib/image-loader";
import ProductImage from "./ProductImage";

type Img = { src: string; alt: string; color?: string };

const SWIPE_PX = 40;
// Shared with the preloading in ProductDetail, so both ask for the same file.
export const mainImageSize = { width: 1200, height: 1600, sizes: "(min-width: 768px) 50vw, 100vw" };

// Main image on top, every photo as a thumbnail underneath.
// All photos are stacked in one cell; switching crossfades them (opacity + a slight zoom).
// id="product-main-image" is where the add-to-cart animation starts from.
// `variant` is the chosen colour: changing it swaps in that colour's photos with a fade.
export default function ProductGallery({ handle, images, variant }: { handle: string; images: Img[]; variant: string }) {
  const t = useTranslations("product");
  const [active, setActive] = useState(0);
  // New colour: start again from its first photo (state adjusted during render, no effect).
  const [shownVariant, setShownVariant] = useState(variant);
  if (variant !== shownVariant) {
    setShownVariant(variant);
    setActive(0);
  }
  const swipeStart = useRef<number | null>(null);
  const go = (i: number) => setActive((i + images.length) % images.length);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const rtl = document.documentElement.dir === "rtl";
    if (e.key === "ArrowRight") go(active + (rtl ? -1 : 1));
    else if (e.key === "ArrowLeft") go(active + (rtl ? 1 : -1));
    else return;
    e.preventDefault();
  };

  // Swipe on the main image (phones). Direction follows the reading direction.
  const onPointerUp = (e: React.PointerEvent) => {
    if (swipeStart.current === null) return;
    const dx = e.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(dx) < SWIPE_PX) return;
    const rtl = document.documentElement.dir === "rtl";
    go(active + ((dx < 0) !== rtl ? 1 : -1));
  };

  return (
    <div className="md:pt-24" onKeyDown={onKeyDown}>
      <div
        id="product-main-image"
        key={`main-${variant}`}
        onPointerDown={(e) => (swipeStart.current = e.clientX)}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
        className="photo-swap relative mx-auto grid aspect-[3/4] w-full touch-pan-y overflow-hidden md:max-w-[calc((100svh-12rem)*0.75)]"
      >
        <span aria-hidden="true" className="skeleton col-start-1 row-start-1" />
        {images.map((img, i) => {
          const photo = (
            <Image
              src={img.src}
              alt={img.alt}
              {...mainImageSize}
              priority={i === 0}
              // The card-sized photo (usually already cached from the grid) shows at once
              // underneath, so the big one never leaves an empty box while it downloads.
              style={i === active ? { backgroundImage: `url("${imageLoader({ src: img.src, width: 480 })}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
              aria-hidden={i !== active}
              className={`relative col-start-1 row-start-1 size-full object-cover transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                i === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
              }`}
            />
          );
          // Only the first photo morphs in from the product card.
          return i === 0 ? (
            <ProductImage key={img.src} handle={handle}>
              {photo}
            </ProductImage>
          ) : (
            <div key={img.src} className="col-start-1 row-start-1">
              {photo}
            </div>
          );
        })}
      </div>

      {images.length > 1 && (
        <ul key={`thumbs-${variant}`} aria-label={t("gallery")} className="photo-swap no-scrollbar mx-auto mt-3 flex gap-2 overflow-x-auto px-3 md:max-w-[calc((100svh-12rem)*0.75)] md:px-0">
          {images.map((img, i) => (
            <li key={img.src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-pressed={i === active}
                aria-label={t("showImage", { n: i + 1 })}
                className="relative block w-16 overflow-hidden rounded-lg opacity-55 transition duration-300 hover:opacity-90 active:scale-95 aria-pressed:opacity-100 md:w-20"
              >
                <Image src={img.src} alt="" width={160} height={213} className="aspect-[3/4] w-full object-cover" />
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brown-900 transition-transform duration-500 rtl:origin-right ${
                    i === active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
