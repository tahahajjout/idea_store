// The only file that reads product data.
// With Shopify credentials in .env.local, products come from the Storefront API; without them,
// from the demo file data/products.json. Either way pages get the same Product shape.
import demoProducts from "@/data/products.json";
import { shopifyEnabled, storefront } from "./shopify";
import { productTypes, type Localized, type Product, type ProductType } from "./types";

const demo = demoProducts as Product[];
const byNewest = (a: Product, b: Product) => b.createdAt.localeCompare(a.createdAt);

export async function getProducts(): Promise<Product[]> {
  return [...(shopifyEnabled ? await shopifyProducts() : demo)].sort(byNewest);
}

export async function getLatestProducts(limit = 5): Promise<Product[]> {
  return (await getProducts()).slice(0, limit);
}

export async function getProduct(handle: string): Promise<Product | null> {
  return (await getProducts()).find((p) => p.handle === handle) ?? null;
}

// "You may also like": same type first, then a shared colour, then a close price; newest on ties.
export async function getSimilarProducts(handle: string, limit = 8): Promise<Product[]> {
  const all = await getProducts();
  const current = all.find((p) => p.handle === handle);
  if (!current) return [];
  const colors = new Set(current.colors.map((c) => c.hex));
  const score = (p: Product) =>
    (p.type === current.type ? 4 : 0) +
    (p.colors.some((c) => colors.has(c.hex)) ? 2 : 0) +
    (Math.abs(p.price - current.price) <= current.price * 0.3 ? 1 : 0);
  return all
    .filter((p) => p.handle !== handle)
    .map((p, i) => ({ p, s: score(p), i })) // i keeps newest-first order on ties
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map(({ p }) => p);
}

export async function searchProducts(query: string): Promise<Product[]> {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return [];
  return (await getProducts()).filter((p) => Object.values(p.title).some((t) => t.toLocaleLowerCase().includes(q)));
}

// ---- Shopify ---------------------------------------------------------------------------

// ponytail: one cached list of every product (up to 100), refreshed each minute. Fine for a
// small shop; past ~100 products, paginate and fetch per page instead.
const CACHE_MS = 60_000;
let cache: { at: number; products: Promise<Product[]> } | null = null;

function shopifyProducts() {
  if (!cache || Date.now() - cache.at > CACHE_MS) {
    const products = fetchShopifyProducts();
    cache = { at: Date.now(), products };
    products.catch(() => (cache = null)); // don't keep a failed request
  }
  return cache.products;
}

type ShopifyProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  createdAt: string;
  tags: string[];
  productType: string;
  availableForSale: boolean;
  priceRange: { minVariantPrice: { amount: string } };
  options: { name: string; optionValues: { name: string; swatch: { color: string | null } | null }[] }[];
  images: { nodes: { url: string; altText: string | null }[] };
  variants: { nodes: { id: string; availableForSale: boolean; price: { amount: string }; selectedOptions: { name: string; value: string }[] }[] };
};

const PRODUCTS_QUERY = `
  query Products($language: LanguageCode!) @inContext(country: MA, language: $language) {
    products(first: 100, sortKey: CREATED_AT, reverse: true) {
      nodes {
        id handle title description createdAt tags productType availableForSale
        priceRange { minVariantPrice { amount } }
        options { name optionValues { name swatch { color } } }
        images(first: 20) { nodes { url altText } }
        variants(first: 100) { nodes { id availableForSale price { amount } selectedOptions { name value } } }
      }
    }
  }`;

const COLOR_OPTION = /^(colou?r|couleur)$/i;
const SIZE_OPTION = /^(size|taille)$/i;

// Swatch colours for the demo colour names, used when a colour has no swatch set in Shopify.
const KNOWN_COLORS = new Map(demo.flatMap((p) => p.colors.map((c) => [c.name.en.toLowerCase(), c.hex] as const)));

async function fetchShopifyProducts(): Promise<Product[]> {
  type Result = { products: { nodes: ShopifyProduct[] } };
  // Same products in each language; translations come from Shopify (Translate & Adapt).
  const [en, fr, ar] = await Promise.all(
    (["EN", "FR", "AR"] as const).map((language) => storefront<Result>(PRODUCTS_QUERY, { language })),
  );
  const byId = (r: Result) => new Map(r.products.nodes.map((p) => [p.id, p]));
  const frById = byId(fr);
  const arById = byId(ar);
  return en.products.nodes.map((p) => toProduct(p, frById.get(p.id) ?? p, arById.get(p.id) ?? p));
}

function toProduct(en: ShopifyProduct, fr: ShopifyProduct, ar: ShopifyProduct): Product {
  const L = (get: (p: ShopifyProduct) => string): Localized => ({ en: get(en), fr: get(fr), ar: get(ar) });
  const colorIndex = en.options.findIndex((o) => COLOR_OPTION.test(o.name));
  const sizeIndex = en.options.findIndex((o) => SIZE_OPTION.test(o.name));

  // Colours keep the site's identity: a colour code (from the Shopify swatch when set).
  const colors =
    colorIndex < 0
      ? []
      : en.options[colorIndex].optionValues.map((v, i) => ({
          name: L((p) => p.options[colorIndex]?.optionValues[i]?.name ?? v.name),
          hex: (v.swatch?.color ?? KNOWN_COLORS.get(v.name.toLowerCase()) ?? colorFromName(v.name)).toUpperCase(),
        }));
  const hexOf = (enName: string) => colors.find((c) => c.name.en === enName)?.hex ?? "";

  // Convention for several photos per colour: a photo's alt text contains its colour's name
  // ("Heavy hoodie — Sand"). Longest names first, so "Black stripe" wins over "Black".
  const longestFirst = [...colors].sort((a, b) => b.name.en.length - a.name.en.length);
  const images = en.images.nodes.map((img) => {
    const color = longestFirst.find((c) => img.altText?.toLowerCase().includes(c.name.en.toLowerCase()));
    const title = L((p) => p.title);
    const alt = color
      ? { en: `${title.en} — ${color.name.en}`, fr: `${title.fr} — ${color.name.fr}`, ar: `${title.ar} — ${color.name.ar}` }
      : title;
    return { src: img.url, alt, color: color?.hex };
  });

  const typeFromTags = en.tags.find((tag): tag is ProductType => (productTypes as readonly string[]).includes(tag));

  return {
    id: en.id,
    handle: en.handle,
    type: typeFromTags ?? "accessories",
    title: L((p) => p.title),
    description: L((p) => p.description),
    price: Number(en.priceRange.minVariantPrice.amount),
    images,
    sizes: sizeIndex < 0 ? ["One size"] : en.options[sizeIndex].optionValues.map((v) => v.name),
    colors,
    available: en.availableForSale,
    createdAt: en.createdAt,
    variants: en.variants.nodes.map((v) => ({
      id: v.id,
      color: hexOf(v.selectedOptions.find((o) => COLOR_OPTION.test(o.name))?.value ?? ""),
      size: v.selectedOptions.find((o) => SIZE_OPTION.test(o.name))?.value ?? "One size",
      available: v.availableForSale,
      price: Number(v.price.amount),
    })),
  };
}

// A stable, distinct colour code for colour names we don't know and Shopify gives no swatch for.
function colorFromName(name: string) {
  let h = 0;
  for (const ch of name.toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `#${(h & 0xffffff).toString(16).padStart(6, "0")}`;
}
