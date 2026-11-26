# TMAL design direction

Owner brief: "do what is best" (2026-11-26). Direction below written by Claude from the existing brand and the audience; edit freely.

**Design Read:** community hub for Arabic-speaking TrackMania racers, in a night-race motorsport language, dial **ENERGY 3 / RHYTHM 2 / MOTION 2**.

## Identity
- **Who it is for:** players from the Arab world who race TrackMania and want a Saturday race, a crew, and a place to share maps.
- **Personality:** competitive but friendly. Talks like a racer, not like a startup.
- **Identity motif:** the game's own **checkpoint timing UI**. Sections are numbered like checkpoints (`CP1`, `CP2`...), key facts sit in split-time chips with tabular digits, and the one accent stripe is an angled racing line taken from the triangle logo. Swap the logo and the checkpoint language still says "TrackMania league".

## Palette (2 core + 1 accent + 1 semantic pair)
| Token | Value | Use | Reason |
|---|---|---|---|
| `--asphalt` | `#0b0d10` | page background | Race night. Dark is the brand, and the game's menus are dark |
| `--surface` | `#151920` | raised panels | One step of elevation, no glass |
| `--line` | `#2a313b` | dividers, outlines | |
| `--text` | `#f3f1ea` | body text | Warm white, 17:1 on asphalt |
| `--muted` | `#a9b0ba` | secondary text | 8.6:1 on asphalt (AA) |
| `--signal` | `#ffcc2f` | the one accent: primary action, focus ring, checkpoint labels | Existing TMAL yellow |
| `--flare` | `#ff6a3d` | only inside the logo and the primary button's angled edge | Existing TMAL orange, kept rare |
| `--split-ahead` / `--split-behind` | `#3ddc84` / `#ff5a5f` | only in split-time chips | The game's own green/red split meaning |

No gradient text, no glow, no glassmorphism. One gradient only: the logo mark.

## Typography
- **Display:** Orbitron (variable), headings and checkpoint labels only. Reason: its squared techno forms match racing timers and the existing logo.
- **Body (Latin):** Montserrat (variable). Reason: continuity with the current site, sturdy at small sizes.
- **Arabic (display and body):** Noto Kufi Arabic (variable). Reason: geometric Kufi pairs with Orbitron's squared shapes and stays readable as body text.
- Times and numbers: `font-variant-numeric: tabular-nums`.
- All fonts self-hosted from `@fontsource-variable` packages (no Google Fonts request).

## Layout and rhythm (RHYTHM 2)
- Content-first sections, each with a different composition: hero (asymmetric, text left, racing line right), next race (wide timing strip), format (2-column fact list), maps (status panel). No repeated card grids.
- Radius: 4px on chips and buttons, 8px on panels. No pills except the language toggle.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 72, 112 px.

## Motion (MOTION 2)
- Hero: a single car marker travels the racing line once every 6 s (CSS `offset-path`, no JS library). Purpose: shows "racing" without a video. Stops under `prefers-reduced-motion` and when the hero is off-screen.
- Hover/focus transitions on interactive elements only (colour, transform). Nothing that is not clickable moves on hover.
- No loaders, particles, parallax, or scroll-triggered fades.

## Content rules
- No invented people, quotes, numbers, or dates. Discord member counts come from Discord at build time and show their date.
- No em dashes in copy. Specific CTAs ("Join the TMAL Discord", "See race night format").
- Arabic copy was drafted by Claude: **needs a native speaker review** before it is considered final.

## Assets
- Logo: existing triangle mark (unchanged).
- Share image (`src/assets/og/tmal-og.png`): typographic card built from the existing logo and name. No new artwork.
