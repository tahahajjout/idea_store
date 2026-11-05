export const locales = ["en", "fr", "ar"] as const;
export type Locale = (typeof locales)[number];

export type Localized = Record<Locale, string>;

export const productTypes = ["tshirts", "shirts", "sweatshirts", "jackets", "pants", "accessories"] as const;
export type ProductType = (typeof productTypes)[number];

export type ProductImage = { src: string; alt: Localized; color?: string }; // color: hex of the variant shown

export type Product = {
  id: string;
  handle: string;
  type: ProductType;
  title: Localized;
  description: Localized;
  price: number; // MAD
  images: ProductImage[];
  sizes: string[];
  colors: { name: Localized; hex: string }[];
  available: boolean;
  createdAt: string; // ISO date
  // Shopify only: one per colour × size, needed to create a Shopify cart at checkout.
  variants?: { id: string; color: string; size: string; available: boolean; price: number }[];
};

export type Review = {
  id: string;
  productHandle: string;
  name: string;
  rating: number; // 1–5
  comment: string;
  createdAt: string;
  pending?: boolean; // demo: saved locally, not yet approved
};
