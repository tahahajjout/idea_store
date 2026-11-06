import { getLocale } from "next-intl/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct, getSimilarProducts } from "@/lib/catalog";
import { toCard } from "@/lib/card";
import { getReviews } from "@/lib/reviews";
import { pick } from "@/lib/format";
import type { Locale } from "@/lib/types";
import ProductDetail from "@/components/ProductDetail";
import Reviews from "@/components/Reviews";
import ProductRail from "@/components/ProductRail";

type Props = PageProps<"/[locale]/products/[handle]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProduct(handle);
  return product ? { title: pick(product.title, (await getLocale()) as Locale) } : {};
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { handle } = await params;
  const locale = (await getLocale()) as Locale;
  const product = await getProduct(handle);
  if (!product) notFound();

  const images = product.images.map((img) => ({ src: img.src, alt: pick(img.alt, locale), color: img.color }));
  const colors = product.colors.map((c) => ({ name: pick(c.name, locale), hex: c.hex }));
  const asked = (await searchParams).color;
  const initialColor = colors.find((c) => c.hex === asked)?.hex;

  return (
    <>
      <ProductDetail
        handle={product.handle}
        title={pick(product.title, locale)}
        price={product.price}
        variants={(product.variants ?? []).map(({ color, size, price, available }) => ({ color, size, price, available }))}
        description={pick(product.description, locale)}
        images={images}
        colors={colors}
        initialColor={initialColor}
        sizes={product.sizes}
        available={product.available}
      />
      <Reviews handle={product.handle} seed={await getReviews(product.handle)} />
      <ProductRail products={(await getSimilarProducts(product.handle)).map((p) => toCard(p, locale))} />
    </>
  );
}
