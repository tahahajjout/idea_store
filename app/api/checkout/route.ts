// POST /api/checkout  { locale, lines }  →  { url } of the Shopify checkout page.
import { checkoutSchema } from "@/lib/validation";
import { CheckoutError, createCheckout } from "@/lib/checkout";
import { isShopifyCheckoutUrl, shopifyEnabled } from "@/lib/shopify";

const MAX_BODY_BYTES = 20_000;

export async function POST(request: Request) {
  if (!shopifyEnabled) return Response.json({ error: "demo" }, { status: 501 });

  // Only our own pages may call this (stops other sites from creating carts through us).
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return Response.json({ error: "too_large" }, { status: 413 });
  }

  const parsed = checkoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 });

  const buyerIp =
    request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? undefined;

  try {
    const url = await createCheckout(parsed.data.lines, parsed.data.locale, buyerIp);
    if (!isShopifyCheckoutUrl(url)) throw new Error(`Unexpected checkout URL host: ${new URL(url).host}`);
    return Response.json({ url });
  } catch (error) {
    // Details go to the server log only; the visitor gets a generic message.
    console.error("[checkout]", error);
    const status = error instanceof CheckoutError ? 409 : 502;
    return Response.json({ error: "failed" }, { status });
  }
}
