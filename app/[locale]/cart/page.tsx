import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { getProducts } from "@/lib/catalog";
import { pick } from "@/lib/format";
import type { Locale } from "@/lib/types";
import CartView, { type CartProduct } from "@/components/CartView";
import PageTitle from "@/components/PageTitle";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("cart"))("title") };
}

export default async function CartPage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("cart");
  // The cart lives in the browser; the server only supplies what each product looks like.
  const products: Record<string, CartProduct> = Object.fromEntries(
    (await getProducts()).map((p) => [
      p.handle,
      {
        title: pick(p.title, locale),
        price: p.price,
        variantPrices: Object.fromEntries((p.variants ?? []).map((v) => [`${v.color}|${v.size}`, v.price])),
        image: p.images[0].src,
        available: p.available,
        inStock: (p.variants ?? []).filter((v) => v.available).map((v) => `${v.color}|${v.size}`),
        // Per colour code: its name in this language and its first photo.
        colors: Object.fromEntries(
          p.colors.map((c) => [
            c.hex,
            { name: pick(c.name, locale), image: (p.images.find((img) => img.color === c.hex) ?? p.images[0]).src },
          ]),
        ),
      },
    ]),
  );

  return (
    <div className="px-3 pt-32 md:px-6 md:pt-40">
      <PageTitle title={t("title")} />
      <CartView products={products} />
    </div>
  );
}
