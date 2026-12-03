# JewelerTemplate

## Stack

- SvelteKit 5 (runes), TypeScript, Tailwind CSS v4, Cloudflare Workers (`adapter-cloudflare`)

## Architecture

- Storefront template for JewelerCloud clients. No commerce logic here: everything goes through the JewelerCloud public storefront API (`src/lib/server/api.ts`). API shapes are in `src/lib/types.ts` and mirror `container_src/handler/storefront.go` / `cart.go` in `../simplesaas/jewelercloud`.
- Server-rendered only (`csr = false`), CSS inlined, no static assets. Keep it that way: the build must stay one `_worker.js` so JewelerCloud can upload it to Workers for Platforms. Interactions are form actions, not client JS.
- The cart is a cookie of IDs and quantities (`src/lib/server/cart.ts`). Prices always come from the API; never trust or store prices in the cookie.
- Store settings come from Worker bindings only: `STORE_ID`, `API_ORIGIN`, optional `STOREFRONT_ENV` (`production` | `development`). Locally they live in `.dev.vars` (gitignored; template in `.dev.vars.example`). Never put them in `wrangler.jsonc`, because the repo is public.
- Client-specific wording and colors live only in `src/lib/config.ts`. Business facts (name, phone, address, hours) come from the API, never hard-coded.

## Key Conventions

- Follow `AGENTS.md` for the design system. Tailwind-first; shared classes (`btn`, `field`, `label`, `notice`, `eyebrow`, `display`, `wrap`) live in `src/routes/app.css`.
- Tailwind v4: do not `@apply` custom classes; apply core utilities only.
- Comments: a summary under each function name, step comments in the body, and an HTML comment on each section naming the load/config that supplies its data.
- Never use React.
- Dev without a backend: `node scripts/mock-api.mjs` then `npm run dev`.
