"use client";

import { useEffect, useState } from "react";
import { getImageProps } from "next/image";
import { useLocale } from "next-intl";
import { formatPrice, variantPrice } from "@/lib/format";
import type { Locale } from "@/lib/types";
import ProductGallery, { mainImageSize } from "./ProductGallery";
import ProductOptions from "./ProductOptions";

type Img = { src: string; alt: string; color?: string };
type Color = { name: string; hex: string };

type Props = {
  handle: string;
  title: string;
  price: number; // lowest price; the shown price follows the chosen variant
  variants: { color: string; size: string; price: number; available: boolean }[];
  description: string;
  images: Img[];
  colors: Color[];
  initialColor?: string; // colour code to start on (from ?color= in the URL)
  sizes: string[];
  available: boolean;
};

// Holds the chosen colour so the gallery shows that colour's photos.
export default function ProductDetail({ handle, title, price, variants, description, images, colors, initialColor, sizes, available }: Props) {
  const locale = useLocale() as Locale;
  const [color, setColor] = useState(colors.find((c) => c.hex === initialColor) ?? colors[0]);
  // Stock per colour + size (Shopify). Demo data has no variants: the product flag decides.
  const inStock = (hex: string | undefined, s: string) =>
    variants.length === 0 ? available : variants.some((v) => v.color === (hex ?? "") && v.size === s && v.available);
  const firstInStock = (hex: string | undefined) => sizes.find((s) => inStock(hex, s)) ?? sizes[0];
  const [size, setSize] = useState(() => firstInStock(color?.hex));

  // A new colour keeps the chosen size if it's in stock in that colour, else moves to one that is.
  const changeColor = (name: string) => {
    const next = colors.find((c) => c.name === name) ?? colors[0];
    setColor(next);
    if (!inStock(next?.hex, size)) setSize(firstInStock(next?.hex));
  };
  const shown = images.filter((img) => img.color === color?.hex);

  // Once the page has loaded, fetch each other colour's first photo in the background,
  // so switching colour shows it at once. Same srcset as the gallery = same cached file.
  useEffect(() => {
    const id = setTimeout(() => {
      for (const c of colors) {
        const src = images.find((img) => img.color === c.hex)?.src;
        if (!src) continue;
        const { props } = getImageProps({ src, alt: "", ...mainImageSize });
        const img = new window.Image();
        img.sizes = props.sizes ?? "";
        img.srcset = props.srcSet ?? "";
        img.src = props.src;
      }
    }, 1500);
    return () => clearTimeout(id);
  }, [colors, images]);

  return (
    <div className="md:grid md:grid-cols-12">
      <div className="md:col-span-7">
        <ProductGallery handle={handle} images={shown.length ? shown : images} variant={color?.hex ?? ""} />
      </div>
      {/* Sticky glass panel beside the images on desktop; under them on phones. */}
      <div className="md:col-span-5 md:px-6">
        <div className="glass animate-rise mx-2 mt-6 rounded-3xl p-6 md:sticky md:top-28 md:mx-0 md:mt-28 md:p-8">
          {/* dir="auto": text not yet translated (English inside Arabic pages) keeps its own direction. */}
          <h1 dir="auto" className="text-3xl leading-tight font-medium tracking-tight md:text-4xl">{title}</h1>
          <p className="mt-2 text-lg tabular-nums">{formatPrice(variantPrice({ price, variants }, color?.hex, size), locale)}</p>
          <p dir="auto" className="mt-5 max-w-[55ch] text-base leading-relaxed">{description}</p>
          <ProductOptions
            handle={handle}
            sizes={sizes}
            size={size}
            onSizeChange={setSize}
            colors={colors}
            color={color?.name ?? ""}
            onColorChange={changeColor}
            available={inStock(color?.hex, size)}
            sizeInStock={(s) => inStock(color?.hex, s)}
          />
        </div>
      </div>
    </div>
  );
}
