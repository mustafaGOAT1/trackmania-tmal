# DESIGN.md: TMAL v3 direction

Owner brief (2026-11-26): "redesign the whole page, use our Discord pfp and real Trackmania cars,
match the vibe of the official TM website, even more fancy, no AI slop. Saturday tournament is paused."

Brand source of truth: the TMAL Discord server icon (TM wordmark + "ARAB LEAGUE" on green with an
Arabic geometric lattice). The site should feel at home next to the official Trackmania site
(dark stage, real cars, loud italic type, motorsport energy) while being clearly TMAL through the
green and the lattice. Not a clone: no copied layouts or page structure from trackmania.com.

## Design Read
- Audience: Arabic-speaking Trackmania racers, mostly arriving from Discord on a phone.
- Job of the site: show who TMAL is, look legit, send people to Discord. Saturday races are **paused**.
- Dials: ENERGY 4 / RHYTHM 3 / MOTION 3 (v2 was 3/2/2). More imagery and movement, one idea per section.

## Identity
- **Mark:** the Discord server icon, used as is (header, footer, favicon, OG). Never recoloured.
  The banner's League of Arab States emblem is NOT used: it would imply an official endorsement.
- **Signature motif:** the geometric lattice from the icon, drawn as an SVG pattern. Used in exactly
  three places: the status band, the Originals panel and the join band. Never behind body text.
- **Shape language:** slanted edges on image frames, bands and buttons, echoing Trackmania's speed
  shapes. Text blocks stay square.
- **Real cars:** official Trackmania media from Ubisoft Nadeo (trackmania.com key art, Steam store
  screenshots), shown as is (cropped/resized only), credited in the footer and `src/assets/img/CREDITS.md`.

## Palette (tokens at the top of `src/assets/css/site.css`)
| Token | Value | Use |
|---|---|---|
| `--night` | #07090a | page background (the "stage") |
| `--panel` | #0f1412 | raised surfaces |
| `--line` | #22302a | hairlines, borders |
| `--text` | #f4f6f2 | body text |
| `--muted` | #a7b3ab | secondary text |
| `--green` | #5aba00 | brand accent: primary buttons, highlights, focus ring |
| `--green-deep` | #175a00 | band backgrounds (white text passes AA) |
| `--green-ink` | #062200 | text on green buttons |
| `--paused` | #ffb23f | the paused status chip only |

No gradient text, no glow, no glass. Gradients only as dark scrims over photos for legibility.

## Type
- Display: Montserrat variable **italic 800-900, uppercase**, tight tracking.
  Arabic display: Noto Kufi Arabic 800 (no faux italic on Arabic).
- Body: Montserrat 400-600 / Noto Kufi Arabic 400-600, line-height 1.6 / 1.85.

## Motion
- Hero photo: one slow settle (scale 1.06 to 1) on load.
- Image frames: slight zoom on hover (fine pointers only).
- No fade-up-everything reveals, no loaders, no particles.
- All motion off under `prefers-reduced-motion`.

## Components
- Buttons: slanted parallelogram. Primary = green fill + green-ink text; secondary = outline. Min 48px.
- Status chip: amber "Paused" chip on the race page and the home status band.
- Editorial rows: big image in a slanted frame + numbered italic heading + short copy, alternating
  sides. Not a card grid.

## Content rules
- Saturday race: paused. Say so plainly, keep format/rules for when it returns, point to Discord.
- No invented numbers. Discord count is real (build-time fetch) or hidden.
- Arabic copy still needs native-speaker review.
