"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { formatPrice, variantPrice } from "@/lib/format";
import type { Locale } from "@/lib/types";
import ProductGallery from "./ProductGallery";
import ProductOptions from "./ProductOptions";

type Img = { src: string; alt: string; color?: string };
type Color = { name: string; hex: string };

type Props = {
  handle: string;
  title: string;
  price: number; // lowest price; the shown price follows the chosen variant
  variants: { color: string; size: string; price: number }[];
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
  const [size, setSize] = useState(sizes[0]);
  const [color, setColor] = useState(colors.find((c) => c.hex === initialColor) ?? colors[0]);
  const shown = images.filter((img) => img.color === color?.hex);

  return (
    <div className="md:grid md:grid-cols-12">
      <div className="md:col-span-7">
        <ProductGallery handle={handle} images={shown.length ? shown : images} variant={color?.hex ?? ""} />
      </div>
      {/* Sticky glass panel beside the images on desktop; under them on phones. */}
      <div className="md:col-span-5 md:px-6">
        <div className="glass animate-rise mx-2 mt-6 rounded-3xl p-6 md:sticky md:top-28 md:mx-0 md:mt-28 md:p-8">
          <h1 className="text-3xl leading-tight font-medium tracking-tight md:text-4xl">{title}</h1>
          <p className="mt-2 text-lg tabular-nums">{formatPrice(variantPrice({ price, variants }, color?.hex, size), locale)}</p>
          <p className="mt-5 max-w-[55ch] text-base leading-relaxed">{description}</p>
          <ProductOptions
            handle={handle}
            sizes={sizes}
            size={size}
            onSizeChange={setSize}
            colors={colors}
            color={color?.name ?? ""}
            onColorChange={(name) => setColor(colors.find((c) => c.name === name) ?? colors[0])}
            available={available}
          />
        </div>
      </div>
    </div>
  );
}
