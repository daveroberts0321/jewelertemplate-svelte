# Design System

## Visual Direction

A modern jeweler's gallery, not a generic shop theme: deep mineral green, warm porcelain, soft sage surfaces, champagne accents, large serif headlines, and generous but purposeful whitespace. Imagery leads; chrome stays out of the way. Use editorial asymmetry and varied image scale on landing pages instead of repeating equal-width content blocks.

## Palette (defaults; clients may override in `src/lib/config.ts`)

- Ink `#142821`: deep mineral green for the hero, footer, and primary buttons.
- Paper `#f4f3ed`: warm porcelain canvas. Panel `#e5eae3`: soft sage secondary bands and summaries.
- Gold `#d2b77e`: champagne accent for fills, borders, and text on dark. Use `gold-deep` `#6c5935` for accent text on paper.
- Line `#cbd3c9`: hairline borders. Muted `#53645b`: body copy.

## Typography

- Display: Cormorant Garamond for headings, product names, prices in cards.
- Body: Outfit for UI and paragraphs.
- Small uppercase labels use wide tracking (`eyebrow`, buttons, nav). Headings stay tight.

## Components

- Product cards: tall image, name left, price right, "Sold out" badge. No shadows or rounded corners; square edges throughout.
- Buttons are square and uppercase: ink fill with a champagne hover and dark text (`btn`), outlined (`btn-ghost`), or porcelain on dark (`btn-light`).
- Hero is dark with one featured piece; category tiles overlay text on a photo with a dark gradient.
- Home sections use a small numbered eyebrow, large display headline, and a quiet underlined text link. Keep category grids balanced for any category count.
- Inner pages use the shared `PageIntro` for a large editorial title and a concise side note. Shop categories form a horizontal index; product details sit beside a tall gallery.
- Shared default copy must avoid merchant-specific claims. Store facts, merchandise, prices, availability, and contact details come from the API.
- Subscriber hero, About, banner, uploaded media, and journal content comes from the public Website Content API. Use `src/lib/config.ts` only as a shared fallback. Render rich HTML only for content sanitized by JewelerCloud before saving.

## Anti-patterns

- Rounded "SaaS" cards, drop-shadow stacks, blue or purple accents, a second accent color.
- Pure white backgrounds, default Inter dashboards.
- Client JavaScript (breaks the single-Worker build) unless the platform build is changed deliberately.
