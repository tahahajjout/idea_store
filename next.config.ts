import type { NextConfig } from "next";

// Static security headers. The CSP needs a per-request nonce, so it lives in proxy.ts.
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Robots-Tag", value: "noindex, nofollow" }, // demo must not be indexed
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Self-contained server in .next/standalone, used by the Docker image.
  output: "standalone",
  // No image server: Shopify's CDN does the resizing (see lib/image-loader.ts).
  // Few widths on purpose: Shopify makes each width the first time it's asked for (~1.5 s),
  // then serves it from cache (~0.2 s). Fewer widths = visitors hit an already-made file.
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    deviceSizes: [750, 1200, 1800],
    imageSizes: [160, 320, 480],
  },
  // This is all next-intl's createNextIntlPlugin() does for this project. Its plugin also
  // loads @swc/core, whose native binary Windows Smart App Control blocks, so we set it here.
  turbopack: { resolveAlias: { "next-intl/config": "./i18n/request.ts" } },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
