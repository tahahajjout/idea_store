// Shopify Storefront API client: the only place that talks to Shopify.
// Server-only: it uses the private token from .env.local (never sent to the browser).
const API_VERSION = "2026-10"; // pinned so Shopify updates don't change behaviour

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;

// Without credentials (teammate's machine, Docker without keys) the site uses the demo JSON.
export const shopifyEnabled = Boolean(domain && token);

export async function storefront<T>(query: string, variables: Record<string, unknown> = {}, buyerIp?: string): Promise<T> {
  if (typeof window !== "undefined") throw new Error("storefront() must only run on the server");
  if (!shopifyEnabled) throw new Error("Shopify is not configured");

  const res = await fetch(`https://${domain}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Shopify-Storefront-Private-Token": token!,
      // Lets Shopify apply bot protection and limits per shopper, not per server.
      ...(buyerIp ? { "Shopify-Storefront-Buyer-IP": buyerIp } : {}),
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store", // catalog.ts keeps its own short cache
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Shopify Storefront API: HTTP ${res.status}`);
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length) throw new Error(`Shopify Storefront API: ${json.errors[0].message}`);
  return json.data as T;
}

// Checkout pages Shopify gives us must stay on Shopify (or this store's own domain).
export function isShopifyCheckoutUrl(url: string) {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" && (hostname === domain || hostname.endsWith(".myshopify.com") || hostname.endsWith(".shopify.com"));
  } catch {
    return false;
  }
}
