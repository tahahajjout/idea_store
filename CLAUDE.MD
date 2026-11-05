# CLAUDE.md — "Idea" shop (client demo)

Clickable prototype of the brand's online shop, shown to the client before the real build.
No Shopify yet: products come from a local JSON file. The demo must look and feel like the
final site, and the code must switch to Shopify (headless, Storefront API) by changing the
data layer only.

The global CLAUDE.md applies (GSAP + Lenis, React Bits, coding rules, code quality).
This file only adds what is specific to this project. If the two disagree, ask.

---

## 1. Stack

- Next.js (App Router) + TypeScript (strict) + Tailwind CSS v4.
- i18n: `next-intl`, locale in the URL: `/en` (default), `/fr`, `/ar`.
- Validation: `zod` (one schema per form, shared by UI and future API routes).
- Hosting for the demo: Cloudflare Workers via `@opennextjs/cloudflare` (free plan).
- Animation: as in the global CLAUDE.md (GSAP, ScrollTrigger, Lenis). GSAP plugins
  (SplitText, Flip) are allowed.
- Keep dependencies minimal. Ask before adding any package not listed here.

## 2. Folder structure

```
app/[locale]/layout.tsx            html lang + dir, fonts, header, footer, scroll background
app/[locale]/page.tsx              home
app/[locale]/products/[handle]/page.tsx
app/[locale]/contact/page.tsx
app/[locale]/support/page.tsx
app/[locale]/search/page.tsx
components/                        one component per file, PascalCase
lib/catalog.ts                     the ONLY file that reads product data
lib/reviews.ts                     the ONLY file that reads/writes reviews
lib/validation.ts                  zod schemas (review, support message, search query)
lib/types.ts                       Product, Review, Locale…
lib/site.ts                        brand name, social links, WhatsApp number (constants)
data/products.json                 demo products
data/reviews.json                  seed reviews for the demo
messages/en.json fr.json ar.json   every UI string
public/logo.svg                    client logo (placeholder text "Idea" until provided)
```

## 3. Data layer (what makes the Shopify switch easy)

`lib/catalog.ts` exposes async functions with the same shape the Storefront API will need:

```ts
getLatestProducts(limit = 5): Promise<Product[]>   // newest first (createdAt)
getProducts(): Promise<Product[]>
getProduct(handle: string): Promise<Product | null>
searchProducts(query: string): Promise<Product[]>
```

- Pages and components never import `data/*.json` directly.
- `Product`: `id`, `handle`, `title` (`{ en, fr, ar }`), `description` (`{ en, fr, ar }`),
  `price` (number, MAD), `images` (`{ src, alt }[]`), `sizes` (`string[]`),
  `colors` (`{ name: { en, fr, ar }, hex }[]`), `available` (boolean), `createdAt` (ISO date).
- Prices: `Intl.NumberFormat(locale, { style: "currency", currency: "MAD" })`.
- Later: `catalog.ts` calls Shopify, `reviews.ts` calls Judge.me (server-side, private token).
  Nothing else changes.

## 4. Pages

### Header (every page)

- Logo centered at the top (links to home).
- Three-dot menu (⋮) at the top left. Opens a sidebar with: Home, Contact, Support,
  plus the language switcher (EN / FR / AR).
- Search bar: filters products as the user types (debounced); Enter goes to `/search?q=`.
- In Arabic (RTL), everything mirrors: the menu button moves top right and the sidebar
  slides in from the right.
- Sidebar: focus trap, closes on Esc, on overlay click and on route change; `aria-expanded`
  on the button.

### Home

1. **Latest products carousel**: the newest products (`getLatestProducts`). Swipe on mobile,
   arrows + keyboard on desktop, autoplay pauses on hover/focus. Each slide links to its
   product page.
2. **Other products**: grid of the remaining products under the carousel.
3. Footer: `© 2026 Idea` (see open questions).

### Product page

- Image gallery, name, price, sizes (selectable), colors (swatches, selectable),
  availability ("In stock" / "Sold out"; sold-out disables "Add to cart").
- **Customer feedback** on this product: average stars + list of reviews, then a form with
  a 1–5 star rating (keyboard accessible: radio group), name, and comment.
- Demo behaviour: new reviews are saved in `localStorage` and shown with the seed reviews,
  marked "pending approval". Future: Judge.me via a server route.

### Contact

- Instagram, TikTok and WhatsApp: icon + label + link, from `lib/site.ts`.

### Support

- Form: name, email, message. Demo: validate, then show a confirmation.
  Nothing is sent. Future: server route + Cloudflare Turnstile + email service.

## 5. Design

### Palette (Tailwind v4 `@theme` tokens, use only these names)

| Token       | Hex       | Use                                                            |
| ----------- | --------- | -------------------------------------------------------------- |
| `brown-900` | `#582900` | top background, primary buttons, active states                 |
| `brown-700` | `#845A4A` | hover, borders, secondary surfaces                             |
| `brown-600` | `#8A6C5A` | pressed/click states, muted UI                                 |
| `brown-500` | `#997E73` | bottom background, cards, highlights                           |
| `cream`     | `#FFF8F2` | text on brown (added for readability, not in the client brief) |
| `ink`       | `#2A1400` | text on light surfaces (added for readability)                 |

- Never hard-code hex values in components; use the tokens.
- The "Visual style for websites" section of the global CLAUDE.md does NOT apply here:
  this client's brief (brown palette) wins.

### Scroll background

- (Updated 2026-11-03 by the user: Zara-like, simpler and smoother, mostly brown and beige,
  a little glassy.) The page background starts `brown-900` and fades to `bone` (#E6D7C3, warm sand)
  over the first ~90% of a screen of scrolling. Not near-white: the user found #F7F2EB too
  bright (restore it with git tag `colors-brown-to-bone`). One GSAP ScrollTrigger
  (`scrub`) fades a fixed brown layer's opacity; no per-frame React state.
- Text on the page background uses the `fg` token: cream on brown, flipping to `brown-900`
  (class `is-light` on `<html>`) halfway through the fade. Text on images or panels uses
  `.glass` (cream tint + blur, ink text) or `.glass-dark` (brown tint, cream text).
- Extra tokens: `beige` #EADFD0 (image grounds, surfaces), `bone` #E6D7C3 (page bottom).

### Motion (on top of the global rules)

- Page load: logo and header reveal, carousel slides in.
- Headings: SplitText reveal on scroll. Product cards: staggered reveal.
- Product card → product page: shared image transition (GSAP Flip or the View Transitions API).
- Hover/click: color shifts within the palette, small scale on cards and buttons.
- Animate only `transform` and `opacity`. 60 fps on a mid-range Android phone.
- RTL: flip every horizontal motion (x, slide direction, carousel direction) in Arabic.

### Typography

- One Latin grotesk + one Arabic font (e.g. IBM Plex Sans Arabic) via `next/font`.
- Use logical properties everywhere (`ms-`, `me-`, `ps-`, `pe-`, `start`, `end`), never
  `left`/`right`, so RTL works without extra CSS.

## 6. Languages

- English (default), French, Arabic. All UI strings live in `messages/*.json`.
  No hard-coded text in components.
- `<html lang dir>` set from the locale (`dir="rtl"` for `ar`).
- Switching language keeps the current page (same path, other locale).
- Product content comes from the `{ en, fr, ar }` fields.

## 7. Security (demo or not, same standard)

- While writing code that touches input, links, storage or headers: follow
  `securitymaxxing:secure-coding`.
- User input (reviews, support, search) is untrusted:
  - validated with the zod schemas (review: name ≤ 60, comment 3–1000 chars, rating 1–5;
    support message ≤ 2000);
  - rendered as plain text only. No `dangerouslySetInnerHTML` anywhere in the project;
  - data read back from `localStorage` is parsed with `safeParse` inside `try/catch`;
    invalid entries are dropped.
- Search query: used only for filtering and in the URL, never injected into HTML.
- External links (socials, WhatsApp): fixed allowlist in `lib/site.ts`,
  `target="_blank" rel="noopener noreferrer"`. WhatsApp text via `encodeURIComponent`.
- Security headers on every response (Next config or middleware): strict CSP with nonces,
  `frame-ancestors 'none'`, HSTS, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, minimal `Permissions-Policy`.
- No secrets in the repo. Only `.env.example`. Future Shopify private token and Judge.me
  token: server-only, never `NEXT_PUBLIC_`.
- Demo must not be indexed: `robots` meta `noindex` + `X-Robots-Tag: noindex`,
  plus a small "Demo" badge on every page.
- Exact versions in `package.json`, lockfile committed.

## 8. Skills to use (check `/plugin` for the current list)

| When                                                   | Skill / plugin                                                                  |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Before designing a page or component                   | `frontend-design`, `taste-skill`, `ui-ux-pro-max`, `avoid-ai-design`            |
| Animated/interactive components                        | React Bits first (global rule), then build                                      |
| Writing button labels, errors, empty states (EN/FR/AR) | `design:ux-copy`                                                                |
| After each page is built                               | `design:design-critique`, `design:accessibility-review`                         |
| While coding forms, links, headers                     | `securitymaxxing:secure-coding`                                                 |
| Before every delivery to the client                    | `securitymaxxing:deps`, `securitymaxxing:secrets`, `securitymaxxing:ship-check` |
| Before the final handoff                               | `claude-security` scan                                                          |

## 9. Definition of done (check before saying a page is finished)

- Works at 390 px (phone) and 1440 px (desktop), in EN, FR and AR (RTL mirrored correctly).
- Keyboard only: menu, carousel, sizes, colors, stars and forms all usable; visible focus.
- `prefers-reduced-motion` respected (see global rules).
- Background gradient correct at top / middle / bottom, text readable at each point.
- No console errors; `npm run build` and `npm run lint` pass; TypeScript has no errors.
- Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95.
- Screenshot each page with Playwright (phone + desktop, 3 languages) and look at them.

## 10. Open questions for the client (ask, don't guess)

- Footer: the brief says "@2026 Idea". Is "Idea" the brand name, and should it be "© 2026 Idea"?
- ~~Instagram, TikTok links~~ (answered 2026-11-05: @ideas__daily, @idea.store21, email
  idea.company.contact@gmail.com — in `lib/site.ts`). Still missing: WhatsApp number.
- Real products: names, photos, prices, sizes, colors (placeholders until then).
- How many products in the "latest" carousel (default 5)?
- Logo file (SVG preferred) → `public/logo.svg`.
