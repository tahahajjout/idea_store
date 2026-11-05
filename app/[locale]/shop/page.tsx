import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { getProducts } from "@/lib/catalog";
import { toCard } from "@/lib/card";
import { pick } from "@/lib/format";
import { filtersFromParams, priceBuckets, type Filters } from "@/lib/filters";
import { productTypes, type Locale } from "@/lib/types";
import ShopView, { type ShopItem, type ShopOptions } from "@/components/ShopView";
import PageTitle from "@/components/PageTitle";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "28", "30", "32", "34", "36", "One size"];

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("shop"))("title") };
}

export default async function ShopPage({ searchParams }: PageProps<"/[locale]/shop">) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("shop");
  const products = await getProducts();

  const items: ShopItem[] = products.map((p) => ({
    card: toCard(p, locale),
    variants: Object.fromEntries(p.colors.map((c) => [c.hex, toCard(p, locale, c.hex)])),
    price: p.price,
    colors: p.colors.map((c) => c.hex),
    sizes: p.sizes,
    type: p.type,
  }));

  // Only offer choices that at least one product has.
  const colorNames = new Map(products.flatMap((p) => p.colors.map((c) => [c.hex, pick(c.name, locale)] as const)));
  const sizes = new Set(products.flatMap((p) => p.sizes));
  const options: ShopOptions = {
    type: productTypes.filter((type) => products.some((p) => p.type === type)),
    price: priceBuckets.filter((b) => products.some((p) => p.price >= b.min && p.price < b.max)).map((b) => b.id),
    color: [...colorNames].map(([hex, name]) => ({ hex, name })),
    size: [...SIZE_ORDER.filter((s) => sizes.has(s)), ...[...sizes].filter((s) => !SIZE_ORDER.includes(s))],
  };

  // Shared links like /shop?size=M&type=pants open with those filters on.
  const raw = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) for (const v of [value ?? []].flat()) params.append(key, v);
  const allowed: Filters = { ...options, color: options.color.map((c) => c.hex) };
  const initial = filtersFromParams(params, allowed);

  return (
    <div className="px-2 pt-32 md:px-6 md:pt-40">
      <div className="px-1">
        <PageTitle title={t("title")} />
      </div>
      <ShopView items={items} options={options} initial={initial} />
    </div>
  );
}
