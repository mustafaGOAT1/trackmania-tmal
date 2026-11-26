# CLAUDE.md

Guidance for AI agents working in this repo. Read `README.md` for commands and `DESIGN.md` before any UI change.

## What this is
Static Eleventy 3 site for the TrackMania Arab League community, EN + AR (RTL), on GitHub Pages
at the project path `/trackmania-tmal/`. Every page template paginates over `src/_data/locales.js`.

## Rules
- Run `npm run ci` before every commit. It must pass (data check, build, html-validate, Playwright + axe).
- Every fix or feature gets a test in `tests/`.
- Text lives only in `src/_data/i18n/{en,ar}.json`. Both files keep identical keys; `scripts/validate-data.mjs` enforces it.
- No em dashes in copy. No invented stats, testimonials, players or events. Empty data shows an empty state.
- Arabic: wrap Latin names inside Arabic strings in U+2066/U+2069 (LRI/PDI). Digits are Western (`ar-u-nu-latn`).
- Use CSS logical properties (`inline`/`block`) so RTL mirrors automatically.
- CSP is a `<meta>` in `src/_includes/layouts/base.njk`: no inline scripts/styles, no third-party hosts.
  JSON-LD `<script type="application/ld+json">` is fine.
- Links are root-relative (`/assets/...`, `/{{ loc.prefix }}page.html`); the HtmlBase plugin adds the path prefix.
- Discord invite is only in `src/_data/site.js`. Tests fail if any other Discord URL appears.
- Motion: hero photo settle + image hover zoom only; all off under `prefers-reduced-motion`.
- Trackmania images are official Ubisoft Nadeo media, unmodified (crop/resize only); sources in `src/assets/img/CREDITS.md`.
- Saturday races: `site.race.status` in `src/_data/site.js` is "paused" (shows Paused chips, hides next-race strip). Set "active" when they return.
- No secrets in code. None are needed today; if one ever is, use env vars and add `.env.example`.

## Open items
- Saturday races paused (2026-11-26). `site.race.startUtc` is null until a start time is fixed.
- Arabic copy needs a native-speaker review.
