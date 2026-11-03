// The only file that reads product data. Swap the body of each function
// for a Shopify Storefront API call later; the signatures stay the same.
import products from "@/data/products.json";
import type { Product } from "./types";

const all = products as Product[];

const byNewest = (a: Product, b: Product) => b.createdAt.localeCompare(a.createdAt);

export async function getProducts(): Promise<Product[]> {
  return [...all].sort(byNewest);
}

export async function getLatestProducts(limit = 5): Promise<Product[]> {
  return (await getProducts()).slice(0, limit);
}

export async function getProduct(handle: string): Promise<Product | null> {
  return all.find((p) => p.handle === handle) ?? null;
}

export async function searchProducts(query: string): Promise<Product[]> {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return [];
  return (await getProducts()).filter((p) =>
    Object.values(p.title).some((t) => t.toLocaleLowerCase().includes(q)),
  );
}
