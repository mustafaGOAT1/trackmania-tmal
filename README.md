# TMAL, TrackMania Arab League

Community site for Arabic-speaking TrackMania racers, in English and Arabic.
Live: https://mustafagoat1.github.io/trackmania-tmal/ (Arabic: `/ar/`)

Static site built with [Eleventy](https://www.11ty.dev/), deployed to GitHub Pages by GitHub Actions.
No frameworks, no CDNs, no trackers: one stylesheet, one small script, self-hosted fonts.

## Run it

Needs Node 20+ and Google Chrome (tests and the OG image use your installed Chrome).

```sh
npm install
npm run dev        # live preview at http://localhost:8080/trackmania-tmal/
npm run ci         # what CI runs: data check, build, HTML lint, Playwright + axe tests
```

Other scripts:

| Script | What it does |
|---|---|
| `npm run build` | Build to `_site/` |
| `npm run serve` | Serve `_site/` like GitHub Pages (prefix + 404) |
| `npm test` | Playwright tests (needs a build first) |
| `npm run check:invite` | Fails if the Discord invite is invalid or expiring |
| `node scripts/make-og.mjs` | Re-render the share image after a build |

## Common edits

| I want to... | Edit |
|---|---|
| Change the Discord invite | `src/_data/site.js` (`discordInvite` and `discordInviteCode`) |
| Pause / resume Saturday races | `src/_data/site.js` → `race.status`: `"paused"` or `"active"` |
| Set a fixed race start time | `src/_data/site.js` → `race.startUtc`, e.g. `"19:00"` (UTC). Turns on local time + countdown (when active) |
| Change any text | `src/_data/i18n/en.json` **and** `ar.json` (same keys in both; the build checks this) |
| Publish race results | `src/_data/results.json`: `[{ "date": "2026-11-28", "winner": "PlayerName" }]` |
| List a published map | `src/_data/maps.json`: `[{ "name": "...", "author": "...", "url": "https://trackmania.exchange/..." }]` |
| Change colours/spacing | Tokens at the top of `src/assets/css/site.css` (see `DESIGN.md` first) |

Empty `results.json` / `maps.json` show an honest "nothing yet" message, never placeholder data.

## Deploy

Push to `main`. The workflow in `.github/workflows/deploy.yml` builds, tests and publishes `_site/` to Pages.
It also runs daily to refresh the Discord member count and check the invite.
One-time setup: repo **Settings → Pages → Source: GitHub Actions**.

No secrets are needed. The Discord counts come from the public invite endpoint, so there is no `.env`.

## Layout

```
src/_data/        site config, i18n (en/ar), Discord fetch, results/maps data
src/_includes/    base layout, header, footer, next-race strip
src/pages/        one template per page, built once per language
src/assets/       css, js, favicon, og image
scripts/          local server, data validation, invite check, OG image
tests/            Playwright + axe
```

## Arabic font subset

`src/assets/fonts/noto-kufi-arabic.woff2` is Noto Kufi Arabic cut down to the core Arabic block (54 KB instead of 124 KB).
Regenerate after updating the font package (needs `pip install fonttools brotli`):

```sh
python -m fontTools.subset node_modules/@fontsource-variable/noto-kufi-arabic/files/noto-kufi-arabic-arabic-wght-normal.woff2 \
  --unicodes="U+0600-06FF,U+200C-200F,U+2066-2069,U+FEFF,U+00A0,U+0020-002F,U+003A-0040" \
  --layout-features='*' --flavor=woff2 --output-file=src/assets/fonts/noto-kufi-arabic.woff2
```
