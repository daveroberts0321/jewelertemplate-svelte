# JewelerTemplate

The storefront template for [JewelerCloud](../simplesaas/jewelercloud) clients. SvelteKit 5 + Tailwind v4, server-rendered, one Cloudflare Worker per store.

It owns **no commerce logic**. Products, prices (including live gold/silver spot pricing), stock, coupons, tax, Stripe Connect checkout and orders all live in JewelerCloud. This site only calls the public API:

```
{API_ORIGIN}/api/storefront/{STORE_ID}
  GET   ""                  store info, categories, active products
  GET   /products/:id       one product, images, option groups
  GET   /media/:id          product image (proxied through /media/:id on this site)
  POST  /cart               price a bag (the cart cookie holds only IDs + quantities)
  POST  /checkout           create the order → Stripe Checkout URL

{API_ORIGIN}/api/store-content/{STORE_ID}
  GET   ""                  subscriber hero, About content, active banners, published posts, media types
  GET   ?post=:slug         one published journal post
  GET   /media/:id          subscriber-uploaded image or video (proxied through /content-media/:id)
```

## Pages

| Route | What it does |
|---|---|
| `/` | Subscriber hero and banners, adaptive category gallery, new arrivals, product spotlight, story, journal previews, store visit (physical stores only) |
| `/shop` | Collection index, search, sort, paging. All server-side (`?category= &q= &sort= &page=`) |
| `/products/[id]` | Swipeable gallery, option pickers (ring size, engraving…), add to bag, related pieces, Product JSON-LD |
| `/cart` | API-priced bag, promo code, ship vs. local pickup, redirect to Stripe |
| `/order/success` | Clears the bag after payment (the Stripe webhook confirms the order, not this page) |
| `/about` `/contact` `/policies` | Story, contact + hours + directions, shipping/returns/care |
| `/blog` `/blog/[slug]` | Published subscriber journal posts; navigation appears only when posts exist |
| `/sitemap.xml` `/robots.txt` | Generated from the live catalog |

There is **no client JavaScript** (`csr = false`) and CSS is inlined, so the build is a single `_worker.js` with no static assets. That is exactly what JewelerCloud's "Publish store" uploads to Workers for Platforms. The mobile menu, gallery thumbnails and accordions use plain HTML (`<details>`, `#anchors`), and every action is a form POST.

## Making it a client's site

Subscribers edit their hero, About page, active banners, uploaded images/videos, and journal posts in JewelerCloud's **Website Content** screen. The storefront reads this per store at runtime. Edit **`src/lib/config.ts`** for shared fallback copy and colors:

Saved subscriber fields are used exactly as entered, including intentionally blank optional fields. Shared fallback copy appears only when that store has no Website Content record. Website Content responses are cached for up to 60 seconds, matching the editor's publication message.

- `announcement`, `tagline`, `hero`, `trust`, `story`, `policies`, `social`, `poweredBy`
- `theme`: override any color (`ink`, `paper`, `panel`, `line`, `muted`, `gold`, `goldDeep`) to match the client's brand

Store name, phone, email, address, hours, categories, product images, prices, availability, and options also come live from JewelerCloud. The home page selects featured and spotlight pieces from each store's catalog and adapts category layout to the number of collections. Defaults are deliberately neutral (no invented return windows or shipping promises): replace the `policies` text with the client's real terms.

## Develop

```bash
npm install

# Option A: no backend needed. A mock of the storefront API with sample jewelry.
node scripts/mock-api.mjs        # http://127.0.0.1:8788
npm run dev                      # http://localhost:5173

# Option B: against a real local JewelerCloud (npm run dev:local in that repo).
# Set STORE_ID in .dev.vars to an ACTIVE store's id; API_ORIGIN is already :8788 there.
```

## Configuration

A store is set by three bindings. None of them live in the repo, so it can be public:

| Binding | Meaning | Local (`.dev.vars`) | Platform |
|---|---|---|---|
| `STORE_ID` | This store's id in JewelerCloud | required | set on upload |
| `API_ORIGIN` | Storefront API origin | required | set on upload |
| `STOREFRONT_ENV` | `production` or `development` | optional | not sent yet; unset means production |
| `STOREFRONT_RELEASE` | Build label for debugging | optional | set on upload |

`cp .dev.vars.example .dev.vars` and edit it for local development (`.dev.vars` is gitignored). With `STOREFRONT_ENV=development` the site shows a "Development store · not live" banner, adds `noindex` to every page, and `robots.txt` disallows all crawling. Unset or any other value runs the live behavior.

Mock promo code: `WELCOME10`. Mock rings require a size; the "Seraphine Chain" is sold out.

`npm run check` type-checks. `npm run build` produces `dist/_worker.js`.

## Deploying to Cloudflare Workers (automated)

JewelerCloud deploys this template. Its copy lives at `jewelercloud/storefront/app`, and the pipeline is automatic:

1. Edit this template, then `npm run sync:platform`. That copies `src/` and the build config into `jewelercloud/storefront/app`. Mirror any new dependencies into that folder's `package.json` by hand.
2. In jewelercloud, `npm run deploy` (`scripts/deploy.sh`) installs and builds the storefront into `dist/_worker.js`, bakes it into the Go container image, deploys, then calls `sync-storefronts`.
3. `sync-storefronts` re-uploads the bundle to every active store Worker whose release hash is out of date. The 00:00 and 12:00 UTC cron does the same, so stores catch up even if a sync fails.

Each store is a Worker named `store-<id>` in the `jewelercloud-stores` Workers for Platforms namespace. It gets `STORE_ID`, `API_ORIGIN` and `STOREFRONT_RELEASE` as plain-text bindings. Nothing else is configured per store, so every store runs the same code and differs only in the data it fetches. `STOREFRONT_ENV` is read if JewelerCloud sends it; until then every platform store runs as production.

The visual layout, `src/lib/config.ts` fallback wording, and colors are shared by every store on the platform. The store's catalog, business details, hero, About content, banners, and published posts change at runtime. Per-store logo and colors would need new fields in the platform API. A client who needs a fully separate site can deploy a standalone copy of this repo. Set `name` in `wrangler.jsonc`, then pass the bindings on deploy:

```bash
npm run build && npx wrangler deploy \
  --var STORE_ID:<store-id> --var API_ORIGIN:https://jewelercloud.com --var STOREFRONT_ENV:production
```

Before the first live deploy, run `npm run build` here or in jewelercloud. The `dist/_worker.js` it produces is exactly what gets uploaded. Stripe Connect, Workers for Platforms uploads and custom hostnames still need a real account to test end to end (see `docs/jewelry-platform.md`).

## Not built (and why)

- **Contact form / newsletter / reviews / wishlist**: need new endpoints in JewelerCloud.
- **Live price update when picking an option**: would need client JS; the delta is shown in the option label instead.
- **Per-store logo and colors from the platform**: see above.
# jewelertemplate-svelte
