// Renders the 1200x630 Open Graph card (src/assets/og/tmal-og.png) from HTML using the site's fonts.
// Re-run after changing brand text: `npm run build && node scripts/make-og.mjs`
import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { writeFileSync, rmSync } from "node:fs";

// The card is written next to the built fonts so file:// font URLs resolve (setContent pages cannot load them).
const font = (f) => `fonts/${f}`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Orbitron;src:url(${font("orbitron.woff2")});font-weight:400 900}
@font-face{font-family:Montserrat;src:url(${font("montserrat.woff2")});font-weight:100 900}
@font-face{font-family:Kufi;src:url(${font("noto-kufi-arabic.woff2")});font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#0b0d10;color:#f3f1ea;font-family:Montserrat;position:relative;overflow:hidden}
.track{position:absolute;inset:0}
.wrap{position:absolute;left:80px;top:96px;right:80px}
.row{display:flex;align-items:center;gap:28px}
h1{font:900 150px/1 Orbitron;letter-spacing:4px}
.en{font:700 44px/1.2 Montserrat;margin-top:28px}
.ar{font:700 44px/1.5 Kufi;direction:rtl;text-align:left;color:#a9b0ba;margin-top:6px}
.chips{position:absolute;left:80px;bottom:72px;display:flex;gap:14px}
.cp{font:700 26px/1 Orbitron;background:#ffcc2f;color:#0b0d10;padding:12px 16px;border-radius:4px}
.chip{font:700 28px/1 Montserrat;border:2px solid #2a313b;padding:10px 18px;border-radius:4px;background:#151920}
</style></head><body>
<svg class="track" viewBox="0 0 1200 630"><path d="M640 640 C 760 560 800 470 900 450 S 1100 420 1140 300 S 1150 80 1260 40" fill="none" stroke="#1c212a" stroke-width="70" stroke-linecap="round"/><path d="M640 640 C 760 560 800 470 900 450 S 1100 420 1140 300 S 1150 80 1260 40" fill="none" stroke="#2a313b" stroke-width="3" stroke-dasharray="18 20"/><rect x="1118" y="292" width="40" height="22" rx="4" fill="#ffcc2f" stroke="#ff6a3d" stroke-width="3" transform="rotate(-70 1138 303)"/></svg>
<div class="wrap"><div class="row"><svg width="130" height="130" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#ffcc2f"/><stop offset="1" stop-color="#ff6a3d"/></linearGradient></defs><rect width="64" height="64" rx="12" fill="#151920"/><path d="M12 44 L28 18 L52 44 Z" fill="url(#g)"/></svg><h1>TMAL</h1></div>
<p class="en">TrackMania Arab League</p><p class="ar">الدوري العربي لتراك مانيا</p></div>
<div class="chips"><span class="cp">CP1</span><span class="chip">Every Saturday</span><span class="chip">Open race</span></div>
</body></html>`;

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const tmp = resolve("_site/assets/og-card.html");
writeFileSync(tmp, html);
await page.goto(pathToFileURL(tmp).href, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "src/assets/og/tmal-og.png" });
await browser.close();
rmSync(tmp);
console.log("Wrote src/assets/og/tmal-og.png");
