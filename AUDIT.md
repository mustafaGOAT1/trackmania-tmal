# TMAL site: audit and plan (Phases 1 to 4)

Date: 2026-11-26. Scope: the live site `https://mustafagoat1.github.io/trackmania-tmal/` = repo `mustafagoat1/trackmania-tmal` @ `6d9590f`.
No code has been changed. Line numbers refer to that commit.

Owner decisions so far:
- antislop mode: **DURING** (rules applied while planning and building)
- Testimonials, leaderboard players, creators: **placeholders** (not real people)
- Languages: **English + Arabic (RTL)**

---

## Phase 1: Project snapshot

| | |
|---|---|
| What it is | Community site for the TrackMania Arab League: weekly Saturday tournament, original maps, Discord community |
| Stack | 4 hand-written HTML files. Inline `<style>` and `<script>` in each. Tailwind **Play CDN** (in-browser compiler), GSAP 3.12.5 + MotionPathPlugin, Font Awesome 6.4 (full CSS), Google Fonts (Montserrat, Orbitron) |
| Back end / DB / auth | **None.** Editable lists save to the visitor's own `localStorage` only |
| Hosting | GitHub Pages, project site. HTTPS enforced, HSTS on, `Cache-Control: max-age=600` |
| Build / lint / tests / CI | **None exist.** No package.json, README, config, or CLAUDE.md. Nothing to run except a static server |
| How to run | `python -m http.server 8765` in the repo, open `http://127.0.0.1:8765/` (verified: serves 200) |
| Git | 2 commits, both uploads through the GitHub web UI |
| Console | Every page logs the Tailwind "should not be used in production" warning |

**Browser pass (375 / 768 / 1440 px, every page):**

| Page | 375 | 768 | 1440 |
|---|---|---|---|
| index | OK (has mobile menu) | OK | OK, but a stray decorative rectangle shows at the right edge |
| tournament | **overflows to 417px**, Discord button cut off | OK | OK |
| tracks | **overflows to 470px**, Discord cut off, creator bios cut off inside input boxes | OK | OK |
| campaign | **overflows to 437px**, Discord cut off | OK | OK |

Keyboard pass on index: nav links get the browser's thin default outline. Hero buttons (`.btn`) show **no focus indicator at all** (`outline:none`).

**Lighthouse, mobile, live site (baseline for "before"):**

| Page | Perf | A11y | Best Pr. | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| index | 78 | 92 | 96 | 73 | 3.5 s | 0.008 |
| tournament | 76 | 79 | 96 | 90 | 4.1 s | 0 |
| tracks | 74 | 79 | 96 | 90 | 4.3 s | 0 |
| campaign | 76 | 100 | 96 | 90 | 3.8 s | 0.019 |

Google index: site not found in search (not indexed).

---

## Phase 2: Skills map

Tools loaded this session: `web-design-guidelines`, `seo-audit`, `antislop` (DURING), `graphify` (knowledge graph of the repo), `agent-browser` CLI (real Chrome), Lighthouse 12 via npx.
Will load at build time: `antislop-ui` (UI depth), `impeccable` (design polish), `code-review`, `security-review`.

| Area | Why it matters here | Tool / skill | Current level |
|---|---|---|---|
| UI design / identity | Gaming community lives on vibe; current look is a generic AI dark-gradient template | antislop, antislop-ui, impeccable | Weak |
| Design system / tokens | 4 pages each redefine tokens, 3 different `--bg` values | Shared CSS tokens file | Weak |
| Typography | Orbitron + Montserrat ok for racing feel; no Arabic font | antislop-ui | Weak |
| Responsive | 3 of 4 pages overflow on phones | agent-browser at 375/768/1440 | Weak |
| Animation | Infinite car loop + particle canvas, reduced motion only partly honored | web-design-guidelines | Weak |
| Component architecture | Nav, footer, tokens copy-pasted 4 times, already drifting | Static site generator (11ty) partials | Missing |
| State management | localStorage editor on public pages | Remove; read-only JSON data | Weak |
| Navigation / UX | Good mobile menu on index only; dead footer links | web-design-guidelines | Weak |
| Forms / states | No loading, empty, error states anywhere | antislop R-27 | Missing |
| Microcopy | Em dashes, "Learn More", placeholder people | antislop copy rules | Weak |
| Accessibility (WCAG 2.2 AA) | Invisible focus, unlabeled inputs, inaccessible modals | axe-core + Lighthouse + keyboard pass | Weak |
| Performance / CWV | LCP 3.5 to 4.3 s on mobile | Lighthouse | Weak |
| SEO | No meta descriptions, OG, sitemap, canonical; not indexed | seo-audit | Missing |
| i18n / RTL | Owner wants English + Arabic | 11ty i18n, `dir="rtl"`, Arabic font | Missing |
| Back end / API | None needed for a static site. Small jobs (Discord stats) can run as a scheduled GitHub Action | GitHub Actions | Missing (not needed yet) |
| Database | None. JSON data files in the repo are enough | JSON in `/data` | N/A |
| Security | Static site: no auth, no server. Risks: unescaped `innerHTML`, third-party scripts without SRI, no CSP | security-review | Weak |
| Testing | Nothing exists | Playwright + axe-core, html-validate | Missing |
| DevOps | Manual web uploads; no CI | GitHub Actions: build, test, Lighthouse CI, deploy to Pages | Missing |

**Missing tools to add:**
- `gh` (GitHub CLI) is not installed. Needed for Actions and Pages settings: `winget install GitHub.cli`, then `gh auth login`.
- Node is present (npx works). Playwright, axe-core, html-validate and 11ty install per project via npm (no global install).

---

## Phase 3: Full audit

Severity: 🔴 Critical / 🟠 High / 🟡 Medium / 🟢 Low. Effort: S < 30 min, M a few hours, L a day+.
Sorted by severity, then effort.

| # | Area | File / location | Problem | Why it matters | Fix | Sev | Eff |
|---|---|---|---|---|---|---|---|
| 1 | Broken feature | `index.html:742,758,810,840,911` `tournament.html:308,330` `tracks.html:370,379` `campaign.html:255,265` | Discord invite `D2GmNakGW3` is **expired** (Discord API: code 50270) | Every join button, the main goal of the site, is dead | Create a never-expiring invite; keep it in one config value | 🔴 | S |
| 2 | Honesty (antislop R-18) | `index.html:851-886` | "Community Voices" testimonials are invented (owner confirmed) | Fake reviews destroy trust and break Google's review policy | Remove the section | 🔴 | S |
| 3 | Honesty (R-17, R-38) | `tournament.html:359-363`, `tracks.html:391-411,499-503`, `campaign.html:270-287` | Placeholder people shown as a real leaderboard and real creators | Visitors and Google read it as fact | Replace with an honest empty state until real data exists | 🔴 | S |
| 4 | Accessibility (R-32) | `index.html:161`, `tournament.html:92,208`, `tracks.html:268,296`; no `:focus-visible` anywhere | `outline:none` with no replacement on buttons and inputs | Keyboard users cannot see where they are (WCAG 2.4.7) | Global `:focus-visible` ring from a token | 🔴 | S |
| 5 | Content | `index.html:831,837,843`; `tournament.html:337,342` | "Upcoming" events are dated Oct 15/21/29 with no year, all in the past | Site looks abandoned | Remove now; later generate from data or the weekly rule | 🔴 | S |
| 6 | Responsive (R-03) | nav in `tournament.html:299-310`, `tracks.html:361-372`, `campaign.html:246-257` | Page is 417 to 470px wide on a 375px phone; Discord button off-screen; "TMALHome" collision | Most visitors are on phones | One shared nav with the index mobile menu | 🔴 | M |
| 7 | Broken feature / UX | `tournament.html:354-426`, `tracks.html:385-422,438-555` | Public visitors see Save (local), Export JSON, Reset, Add, Remove controls; edits only reach their own browser | Looks broken; content inside `<input>` is invisible to search and unlabeled for screen readers | Render read-only from `/data/*.json`; maintainers edit JSON in GitHub | 🔴 | M |
| 8 | Security | `tournament.html:526-533,542-549`; `tracks.html:464-470,483-489` | `innerHTML` with values from localStorage, no escaping | Self-XSS; a `"` in a name breaks the field | Goes away with #7; otherwise build nodes with `textContent` | 🟠 | S |
| 9 | Broken links (R-26) | `index.html:930,931,938,939` | Track Creation Guide, Contact Us, Privacy Policy, Terms link to `#` | Dead controls | Remove, or build the real pages | 🟠 | S |
| 10 | SEO | `<head>` of all 4 pages | No meta description, Open Graph, Twitter card, canonical, favicon | Discord link previews are blank; Lighthouse SEO 73 | Add per-page meta + share image | 🟠 | S |
| 11 | SEO | site-wide | Not indexed; no `sitemap.xml` | Nobody can find TMAL on Google | Sitemap + Google Search Console (meta-tag verification) | 🟠 | S |
| 12 | Accessibility | `index.html:911-913` | Footer Discord icon link has no accessible name (Lighthouse) | Screen readers announce "link" | `aria-label="TMAL on Discord"`, icon `aria-hidden` | 🟠 | S |
| 13 | Accessibility | `index.html:657-659,1024-1037` | Back-to-top is a clickable `<div>`, no name, not focusable | Keyboard/screen reader users cannot use it | `<button aria-label>` | 🟠 | S |
| 14 | Accessibility | `index.html:744-762,947-959` | Mobile menu: no `aria-expanded`, no Escape, focus not moved or trapped; `aria-hidden` on a container with links | Keyboard and screen reader users get lost | Proper disclosure pattern | 🟠 | S |
| 15 | Motion (R-39) | `index.html:968-975,1001-1017,1019-1021` | Reduced-motion only kills CSS transitions; canvas loop and GSAP cars keep running forever, even off-screen | Vestibular discomfort; battery drain on phones | Stop canvas + GSAP under reduced motion; pause when hero is off-screen | 🟠 | S |
| 16 | Accessibility | `index.html:662-718` | Modals: close is a `<span>×`, no `role="dialog"`, no Escape, no focus trap, placed before `<nav>` | Unusable by keyboard | Native `<dialog>`, or make Rules/FAQ real pages (better for SEO) | 🟠 | M |
| 17 | Performance / Best practices | `index.html:7`, `tournament.html:6`, `tracks.html:7`, `campaign.html:7` | Tailwind Play CDN compiles CSS in the browser; render-blocking; console warning | LCP 3.5 to 4.3 s; Best Practices 96 | Remove; index uses only ~7 utility classes. Risk: its CSS reset goes too, so recheck every page | 🟠 | M |
| 18 | Performance | `index.html:8-11`, `tournament.html:7-9`, others `8-9` | GSAP render-blocking in `<head>`; full Font Awesome CSS + font for ~6 icons; no `preconnect` | Slower first paint | `defer` GSAP; inline SVG icons; preconnect + self-host fonts | 🟠 | M |
| 19 | Security | all `<script src>` / `<link>` to CDNs | No Subresource Integrity, no CSP | A compromised CDN could inject code | SRI hashes or self-host; CSP via `<meta>` (Pages cannot set headers) | 🟠 | S |
| 20 | Performance / UX | `index.html:649-654,1039-1044` | Full-screen loader hides content until `load` + 500 ms | Delays perceived load and LCP | Remove the loader | 🟡 | S |
| 21 | Accessibility | `index.html:814` (h1 to h4), `tournament.html:321` (h1 to h3) | Heading levels skipped (Lighthouse) | Screen reader navigation | Correct levels | 🟡 | S |
| 22 | Accessibility | `index.html:725` | `aria-hidden` with empty value (treated as not hidden) | Minor noise | `aria-hidden="true"` | 🟡 | S |
| 23 | Accessibility | all pages | No skip link; events and testimonials sit outside `<main>` | Keyboard users tab through the nav each time | Skip link; wrap content in `<main>` | 🟡 | S |
| 24 | Bug | `index.html:120` and `:510` | Two `@keyframes pulse`; the second wins, so the hero badge scales instead of pulsing its shadow | Unintended motion | One keyframe per name | 🟡 | S |
| 25 | Craft | ~30 places, e.g. `index.html:57,87,163,237`, inline nav styles in all sub-pages | `transition: all` | Animates layout properties, janky | List properties | 🟡 | S |
| 26 | UX | `.card`, `.event-card`, `.testimonial-card` `:hover` (`index.html:255,343,399`) | Non-clickable cards lift on hover | Suggests a click that does nothing | Hover lift only on links | 🟡 | S |
| 27 | Visual bug | `index.html:795-801` | Parallax rect at x=1400 shows as a cut-off grey slab on the right at 1440px | Looks like a rendering glitch | Remove the layer | 🟡 | S |
| 28 | Copy (R-02, R-15, R-16) | em dashes: `index.html:804,805,814`, `tournament.html:315,324`, `tracks.html:377`, `campaign.html:262`; "Learn More" `index.html:834` | Template copy patterns | Reads as AI-written | Rewrite specific copy (EN + AR) | 🟡 | S |
| 29 | Tap targets (R-03) | footer links, `.footer-links a` 14px | 4 controls per page under 24px tall | Hard to tap | Min 44px target | 🟡 | S |
| 30 | Design system | `:root` in each file (`index.html:13-19`, `tournament.html:11-17`, ...) | Tokens copy-pasted with drifted values (`--bg` #04060a / #05050a / #03040a) | Inconsistency grows with every edit | One `tokens.css` | 🟡 | M |
| 31 | Architecture | all pages | 250 to 640 lines of inline CSS per page; nav and footer differ per page | Every change must be done 4 times (graphify: the editor code is duplicated across 2 pages too) | Shared CSS/JS + templated nav/footer | 🟡 | M |
| 32 | Visual identity (R-09, R-10, R-12, R-13, R-14, R-20) | `index.html:110-119` eyebrow pulse badge, blur on nav/cards/modals/cards (`:39,235,323,379,534`), shadow on everything, 3 identical feature cards `:812-822`, gradient text on every h1 | Template cluster: swap the logo and it could be any "gaming" site | Community identity is the product | Redesign with a real motif (see Stage 3) | 🟡 | L |
| 33 | Thin pages | `tracks.html`, `campaign.html` | Both are "Coming Soon" shells | Thin content; low value in nav | Keep, honest; fill with real maps when ready | 🟢 | S |
| 34 | SEO | `mustafagoat1.github.io/robots.txt` 404 | Lighthouse "robots.txt invalid" | Cosmetic; indexing still works | Only fixable via a `mustafagoat1.github.io` repo | 🟢 | S |
| 35 | Content | all footers | "© 2025" | Looks stale | Current year at build time | 🟢 | S |
| 36 | i18n | `<html lang="en">` everywhere | No Arabic version | Owner wants EN + AR | See Stage 5 | 🟢 | L |
| 37 | DevOps | repo | No README, no CLAUDE.md, no CI, uploads via web UI | Fragile, no safety net | Stage 2 + 6 | 🟢 | M |

Not applicable (no server): password hashing, sessions, rate limiting, CORS, SQL, indexes, N+1, server validation, health endpoint. If a back end is added later (idea #10 below), it gets those.

### Ideas to make it the best

Sorted by impact against effort.

| # | Idea | Benefit | Effort | Priority |
|---|---|---|---|---|
| 1 | **Never-expiring Discord invite in one config value** | Fixes the site's main conversion; future invite changes touch one line | S | Must |
| 2 | **"Next race" block computed from the real rule** (Saturday, 2 h after Cup of the Day), shown in the visitor's timezone with `Intl` | Always correct, no stale dates ever again | S | Must |
| 3 | **Add to calendar (.ics) for the weekly race** | One tap to remember race night | S | Must |
| 4 | **Share card image + Open Graph per page** | Links pasted in Discord/WhatsApp show a proper TMAL card | S | Must |
| 5 | **Content from JSON files** (`/data/events.json`, `results.json`, `maps.json`, `creators.json`) with loading, empty and error states | Admins update the site by editing one file in GitHub; no fake data | M | Must |
| 6 | **Live member / online count from Discord**, fetched by a scheduled GitHub Action into JSON | Real social proof replacing the fake testimonials and stats | M | Must |
| 7 | **English + Arabic with real RTL**, Arabic display/body font, language switch, `hreflang` | Speaks to the actual audience | L | Must |
| 8 | **Rules and FAQ as real pages** (not modals) | Linkable from Discord, indexable, accessible | S | Should |
| 9 | **Weekly results archive**: one page per tournament (maps, top 3, date) | Real history, long-tail search traffic ("TMAL week 14 results") | M | Should |
| 10 | **Map pages linked to Trackmania Exchange** (map ID, author, "play this map") | Turns "Coming Soon" into a real map library | M | Should |
| 11 | **"How to join the TMAL club in-game"** steps with the real club ID | Converts Discord members into in-game players | S | Should |
| 12 | **Structured data**: `Organization` + recurring `SportsEvent` | Eligible for richer Google results | S | Should |
| 13 | **Season leaderboard from the in-game club** via Nadeo API in a scheduled Action (token in GitHub Secrets) | A real leaderboard without manual editing | L | Nice-to-have |
| 14 | **Map submission form** through your existing n8n (validated, rate-limited, posts to a Discord channel) | Easier for creators than finding the channel; webhook stays server-side | M | Nice-to-have |
| 15 | **Live banner when a race is streaming** (Twitch/YouTube) | Pulls visitors into the live event | M | Nice-to-have |

---

## Phase 4: Plan

**Recommended structure change (needs your OK):** move from 4 hand-copied HTML files to **Eleventy (11ty)**, a static site generator. It stays a plain static site on GitHub Pages (no server, nothing to pay), but gives shared nav/footer/tokens, JSON data files, and English/Arabic page generation from one template. A GitHub Action builds and deploys on every push.

### Stage 1: Critical fixes (on the current files, ships same day)
- New Discord invite everywhere (#1). Files: all 4.
- Remove fake testimonials, placeholder people, stale events; honest empty states (#2, #3, #5). Files: index, tournament, tracks, campaign.
- Remove the public editor UI and its `innerHTML` code (#7, #8). Files: tournament, tracks. Your content is not lost: it was never saved on the server.
- Visible focus rings (#4), shared mobile nav on sub-pages (#6), remove dead links (#9), name the icon link and back-to-top (#12, #13).
- Risks: low. Every change checked at 375/768/1440 in Chrome.

### Stage 2: Foundation
- Set up 11ty + npm scripts (`dev`, `build`, `test`, `lint`), shared `tokens.css`, `base.css`, nav/footer partials, `/data` JSON (#30, #31).
- Tests: Playwright smoke test per page (loads, no console errors, no horizontal overflow at 375/768/1440, nav links resolve), axe-core accessibility scan, html-validate.
- GitHub Actions: build + test on push, deploy to Pages.
- README + CLAUDE.md.
- Risks: medium. Deploy switches from "upload files" to "Actions builds the site"; I'll keep the old files until the new deploy is verified. Needs `gh` installed and you logged in.

### Stage 3: Front-end excellence
- Design direction first (antislop R-37): one `DESIGN.md` with palette, type, motif, dials. Proposed read: *community hub for Arabic-speaking TrackMania racers, night-race motorsport language, dial ENERGY 3 / RHYTHM 2 / MOTION 2*. Identity motif idea: checkpoint/split-time styling borrowed from the game's own timing UI (sector times, green/red splits) instead of generic glass cards.
- Redesign pages against it (#32), copy rewrite (#28), remove Tailwind CDN and loader, defer scripts, SVG icons, self-hosted subset fonts (#17, #18, #20), motion fixes (#15, #24, #25, #26, #27), modals to pages (#16), headings/landmarks/skip link/tap targets (#21, #22, #23, #29).
- Risks: visual change is large; I'll show screenshots before replacing anything.

### Stage 4: Back-end excellence
- No server needed. Scheduled GitHub Action for Discord counts (idea #6) with schema validation of every JSON file at build time (a bad edit fails the build instead of breaking the site).
- Security: CSP `<meta>`, SRI or self-hosting for every third-party file (#19), `referrer` policy.
- Risks: low.

### Stage 5: New features (in priority order, your pick)
- Must: ideas 1 to 7. Should: 8 to 12. Nice: 13 to 15.
- Arabic (#7) needs: your Arabic copy or approval of my translation, and a native-speaker check.

### Stage 6: SEO, deployment, monitoring
- Per-page titles/descriptions, OG images, sitemap, canonical, structured data (#10, #11, idea 12), Search Console verification, Lighthouse CI budget in Actions, uptime check on the Discord invite (the Action fails loudly if it expires again).

---

## Results after Stages 1-3 (2026-11-26)

Lighthouse 12, mobile profile, local build served like GitHub Pages:

| Page | Perf | A11y | BP | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| index (before → after) | 78 → 100 | 92 → 100 | 96 → 100 | 73 → 100 | 3.5s → 1.4s | 0 |
| ar/ (new) | 99 | 100 | 100 | 100 | 2.1s | 0 |
| tournament | 76 → 100 | 79 → 100 | 96 → 100 | 90 → 100 | 4.1s → 1.4s | 0 |
| tracks | 74 → 100 | 79 → 100 | 96 → 100 | 90 → 100 | 4.3s → 1.4s | 0 |
| campaign | 76 → 100 | 100 → 100 | 96 → 100 | 90 → 100 | 3.8s → 1.4s | 0 |
| faq (new) | 100 | 100 | 100 | 100 | 1.4s | 0 |

Before = live site; after = local build. Re-checked on the live site after the first deploy (2026-11-26):

| Live page | Perf | A11y | BP | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| / | 99 | 100 | 100 | 100 | 1.1s | 0.018 |
| /ar/ | 97 | 100 | 100 | 100 | 1.2s | 0 |
| /tournament.html | 100 | 100 | 100 | 100 | 1.4s | 0 |
| /tracks.html | 100 | 100 | 100 | 100 | 1.1s | 0 |

Tests: 96 Playwright tests pass (axe WCAG 2.2 A/AA on 12 pages, no horizontal scroll at 320/375/768/1440, links, menu, RTL, motion). html-validate clean. `npm audit`: 0 vulnerabilities.

Security re-audit: no innerHTML/eval, no third-party scripts/styles/fonts, CSP `default-src 'self'` with no inline code, no secrets, Discord invite checked daily in CI.

Open: race start time (site shows the rule until `race.startUtc` is set), native-speaker review of Arabic copy, Search Console verification after deploy.
