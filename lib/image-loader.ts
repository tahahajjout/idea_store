// next/image loader: Shopify's CDN resizes (and serves WebP/AVIF) from a `width` parameter,
// so no image server is needed. Local files (demo data, logo) are served as they are.
export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (src.startsWith("https://cdn.shopify.com/")) {
    const url = new URL(src);
    url.searchParams.set("width", String(width));
    return url.toString();
  }
  return `${src}?w=${width}`; // static files ignore it; next/image expects the width in the URL
}
