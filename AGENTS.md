# AGENTS.md — Nourdic website

Instructions for AI coding agents working in this repo. Read this file fully before writing code.

## What we are building

A one-page brand website for **Nourdic**, a small perfume business in Finland.

- Fully **static**: every page is prerendered at build time. No server, no API routes, no runtime data fetching.
- Content is edited by a non-developer in **Sveltia CMS** at `/admin`. Every save commits JSON files to this repo, and Cloudflare Pages rebuilds the site.
- Two languages: **Finnish (default, `/`)** and **English (`/en/`)**.
- Nothing is sold on the site. Product cards link to an external shop.

Design references (ask the user for access if you cannot open them):
- Page spec: https://claude.ai/artifact/3Tn4JibrTkLBoUFjWCbCEJ
- Visual mockup: https://claude.ai/artifact/NA6jjwp4a8LhdYrqpYr6ry

## Stack

| Part | Choice |
| --- | --- |
| Framework | AnalogJS (Angular meta-framework), started from the Analog **Blog** template |
| Angular style | Standalone components, signals, `ChangeDetectionStrategy.OnPush`, new control flow (`@if`, `@for`) |
| Styling | Tailwind CSS with the design tokens below. No component library. |
| CMS | Sveltia CMS, GitHub backend, config at `public/admin/config.yml` (already written, see below) |
| Content | JSON files under `src/content/`, imported at build time |
| Validation | Zod schemas, run before every build |
| Hosting | Cloudflare Pages, output `dist/analog/public` |
| Fonts | Self-hosted via `@fontsource` (Cormorant Garamond, Inter). **No Google Fonts CDN** (EU privacy). |

Before using any Analog-specific API (routing, prerender, content, i18n), check the current docs at https://analogjs.org. Do not guess APIs from memory. If an API in this file no longer exists, tell the user instead of improvising.

## Hard rules

1. **No runtime CMS or network dependency.** The built site must work if every third-party service except the static host disappears. No `fetch` to external APIs, no server routes (`src/server/`), no SSR in production.
2. **The build must fail loudly on bad content.** Never write `.catch(() => null)` or default missing content to empty values silently. Invalid content means a failed build with a clear error message.
3. **All user-visible text comes from content files**, except tiny UI strings (aria labels, "Days/Hours/…" units), which live in `src/app/i18n/ui.ts` keyed by locale.
4. **Do not change `public/admin/config.yml` field names** without updating the Zod schemas and TypeScript types in the same commit.
5. **Accessibility:** real `<button>`/`<a>` elements, visible focus styles, alt text from content, WCAG AA contrast, touch targets ≥ 44 px, respects `prefers-reduced-motion`.
6. No cart, checkout, accounts, cookies banner or analytics unless the user asks.

## Project structure (target)

```
public/
  admin/index.html        Sveltia loader (pinned version, see Phase 2)
  admin/config.yml        CMS schema (provided)
  uploads/                images uploaded through the CMS
src/
  content/
    site/settings.json    header + footer
    site/hero.json
    site/facts.json
    site/collection.json  product grid heading/intro/"discover more"
    site/drops.json       countdown drops
    site/reviews.json
    products/*.json       one file per product
  content.schema.ts       Zod schemas + inferred types + parseContentFiles (build time only)
  content-modules.d.ts    types for the virtual:nourdic-content/<locale> modules
  app/
    content/content.ts    LocaleContent types + resolveLocale (pure; type-only imports from the schema)
    content/dates.ts      parseDropDate (no-offset dates = Europe/Helsinki)
    i18n/ui.ts            small UI strings per locale
    sections/             header, hero, facts, products, countdown, reviews, footer components
    pages/index.page.ts   Finnish home ("/")
    pages/en/index.page.ts English home ("/en/")
scripts/
  content-files.ts        reads + validates content from disk (incl. missing /uploads files)
  vite-plugin-content.ts  Vite plugin serving virtual:nourdic-content/<locale>
  validate-content.ts     `npm run validate`
```

Remove the Blog template's sample posts, blog routes and `@analogjs/content` usage once the home page works. We do not need Markdown content.

## Content format

Sveltia uses `i18n.structure: single_file`, so every translatable file looks like this:

```json
{
  "fi": { "headline": "Tuoksu, hitaasti.", "image": "/uploads/hero.webp", "imageAlt": "…" },
  "en": { "headline": "Scent, slowly.",   "image": "/uploads/hero.webp", "imageAlt": "…" }
}
```

Non-translated fields (images, prices, dates, URLs) are duplicated into both locales by the CMS. `resolveLocale` in `content.ts` takes a locale and returns that locale's object.

Content is validated **only at build time**, never in the browser. `scripts/vite-plugin-content.ts` runs in Node: it reads the JSON files, validates them with Zod (failing the build on any problem), and serves `virtual:nourdic-content/fi` and `virtual:nourdic-content/en`, each containing only that locale's resolved data as plain JSON. Each page imports its own locale's module and passes it down to the sections. Browser code must never import values from `content.schema.ts` (type imports are fine), so neither Zod nor the other locale reaches the client bundle. `npm run validate` uses the same loader (`scripts/content-files.ts`).

Field names per file are defined in `public/admin/config.yml`. Mirror them exactly in `src/content.schema.ts`. Required vs optional follows `required: false` in the config.

## Design tokens

```
background  #F7F4EF   surface #FFFFFF   sand  #E8DCC8
accent      #B08D5E   accent-text #8A6A40 (accent for small text, passes AA)
text        #2B2620   muted   #7A7064   line  #E3DBCF
serif: "Cormorant Garamond"  (headings, quotes, quick facts, badges' first word)
sans:  "Inter"               (body, nav, prices, buttons)
container max-width 1360px; side padding 24px mobile / 40px desktop
section spacing ~140px desktop / ~72px mobile
radius: hero image 12px, pill buttons full; everything else square
```

Breakpoints: mobile < 640, tablet 640–1024, desktop > 1024. Build mobile-first.

## Sections (in page order)

Match the mockup. Details per section:

1. **Header**: sticky, background color with a bottom line once scrolled. Wordmark left (text "NOURDIC" until a logo exists, from `settings.json`). Anchor links: Products `#products`, Next drop `#drop`, Reviews `#reviews`, Contact `#contact`. FI/EN switch right, linking `/` ⇄ `/en/` (preserve the hash). Mobile: menu button opens a full-screen panel; closes on link click and Escape; focus is trapped while open.
2. **Hero**: inset image, rounded 12px, ~85vh desktop (min 520px), portrait crop on mobile. Bottom gradient overlay for text contrast. Headline + subline bottom-right (bottom-left on mobile). White pill "Shop now" button plus round arrow button, scrolling smoothly to `#products`.
3. **Quick facts**: 4 columns with thin vertical dividers; Roman numeral (generated from index), serif text, 4:5 portrait image. Tablet and mobile 2×2 (all four fit on a phone screen, no horizontal scrolling).
4. **Product grid** (`#products`): heading + intro. Cards for products where `featured` is true, sorted by `order`, max 6. Card: square image, optional badge top-left (italic serif first word + sans second word, e.g. *Limited* Edition; the CMS stores a key `bestseller | limited | new`, translated in `ui.ts`), name left / price right, one-line description. The whole card is a link to `shopUrl`, `target="_blank" rel="noopener"`; if `shopUrl` is empty it is not a link. "Discover more →" links to `collection.json` URL. 3 / 2 / 1 columns.
5. **Countdown** (`#drop`): see the dedicated section below.
6. **Reviews** (`#reviews`): full-width band with background image from content. One review at a time: serif quote, name · detail. Prev/next buttons, position text "1 / 3", keyboard arrows when focused, swipe on touch (pointer events, no library). **No autoplay.** `aria-live="polite"` on the quote region. If a review references a product, show that product's first image small in the corner (desktop only).
7. **Footer** (`#contact`): wordmark + brand sentence; anchor links; contact (email as `mailto:`, phone as `tel:`, city); social links. Bottom row: © current year + "Nourdic", privacy policy link, FI/EN switch. Columns stack on mobile.

## Countdown — behaviour spec

`drops.json` holds a list of drops plus a fallback:

```json
{ "fi": { "drops": [ { "date": "2027-01-15T18:00:00+02:00", "label": "…", "headline": "…", "description": "…",
                       "buttonLabel": "…", "buttonUrl": "…" } ],
          "fallbackHeadline": "…", "fallbackText": "…" },
  "en": { … } }
```

- Active drop = the drop with the **earliest date that is still in the future**, according to the visitor's clock. Sort by date in code; don't trust list order.
- Show days : hours : minutes : seconds, zero-padded, tabular numbers, seconds in `accent-text`. Update once per second.
- When the active drop reaches zero, switch to the next future drop **immediately, without a reload**.
- No future drops: show `fallbackHeadline` + `fallbackText` without the timer. If both are empty, hide the whole section (and its header link).
- Optional small line "Next: <headline>" when another drop follows the active one.
- Dates: parse robustly. If a stored value has no timezone offset, interpret it as **Europe/Helsinki**. Write a small pure function `getActiveDrop(drops, now)` and unit-test it (past, future, equal-to-now, empty list, unsorted input, no-offset strings).
- Rendering: the prerendered HTML shows the drop active **at build time** with the timer as `--`. The browser computes the real state after hydration (`afterNextRender`), so the countdown is correct even if the site hasn't been rebuilt for weeks. Clear the interval on destroy. Pause updates when the tab is hidden (`visibilitychange`).

## Images

- Sveltia converts uploads to WebP. Enable its image optimisation in `config.yml` if it isn't already (max width ~2000 px).
- Use Angular's `NgOptimizedImage` with explicit `width`/`height` or `fill`, `priority` on the hero image only, lazy loading elsewhere.
- Every image has an alt-text field in the CMS; pass it through.

## SEO and meta

Per locale: `<html lang>`, `<title>`, meta description and Open Graph tags from `settings.json`; `hreflang` alternates between `/` and `/en/`; sitemap via Analog's prerender sitemap option; `robots.txt`; favicon placeholder.

## Build and scripts

- `npm run validate`: parses every content file with the Zod schemas and exits non-zero with readable errors (file, locale, field).
- `npm run build`: runs `validate` first, then the Analog static build. Analog writes an empty page with status 200 when a route throws during prerendering, so a hook in `vite.config.ts` fails the build for any prerendered HTML page without a `<main>` element. Every page (including 404) must render `<main>`.
- `npm test`: Vitest (comes with Analog) for `getActiveDrop`, date parsing, the schemas and `content.ts`.
- The build must work offline (no network during build).

## Phases

Work in this order. Commit after each phase with a clear message, and stop for user review where marked **⏸**.

1. **Scaffold cleanup**: remove blog samples; add Tailwind tokens, fonts, base layout, `/` and `/en/` routes; set `static: true` prerender for both routes. ✅ when `npm run build` outputs `index.html` and `en/index.html`.
2. **Content layer**: create sample content files for every section in both languages (use the mockup texts, keep placeholders like `[€XX]`); Zod schemas; `content.ts`; `validate` script; tests. Add `public/admin/index.html` loading a **pinned exact version** of `@sveltia/cms` (check npm for the latest). ✅ when a broken field fails the build with a clear message.
3. **Sections**: build all seven sections against the content layer, matching the mockup on desktop, tablet and mobile. ⏸ user review.
4. **Countdown + carousel behaviour** with tests and accessibility details as specified. ⏸ user review.
5. **SEO, meta, sitemap, 404 page**, Lighthouse pass (target ≥ 95 in all categories on mobile).
6. **Deployment notes**: write `docs/DEPLOY.md` covering Cloudflare Pages settings (build `npm run build`, output `dist/analog/public`, Node version), the Sveltia auth worker (github.com/sveltia/sveltia-cms-auth) and GitHub OAuth app setup, and how to invite an editor. Do not try to create cloud resources yourself.

## When unsure

Ask the user rather than inventing behaviour, especially about content fields, external services or anything that adds a runtime dependency.