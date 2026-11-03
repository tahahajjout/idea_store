# Idea — shop demo

Clickable prototype of the Idea online shop (Next.js, EN / FR / AR). Products and reviews come
from local JSON for now; the code is built to switch to Shopify by changing `lib/catalog.ts`,
`lib/reviews.ts` and `lib/cart.ts` only. Project rules: see `CLAUDE.MD`.

## Run it

With Docker (nothing else needed):

```
docker compose up --build
```

Or with Node 24:

```
npm install
npm run dev        # http://localhost:3000
```

## Checks

```
npm run lint
npm test           # filter logic
npm run build
```
