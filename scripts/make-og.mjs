// Renders the 1200x630 Open Graph card (src/assets/og/tmal-og.png) from HTML using the site's fonts.
// Re-run after changing brand text: `npm run build && node scripts/make-og.mjs`
import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { writeFileSync, rmSync } from "node:fs";

// The card is written next to the built fonts so file:// font URLs resolve (setContent pages cannot load them).
const font = (f) => `fonts/${f}`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Montserrat;src:url(${font("montserrat-italic.woff2")});font-weight:100 900;font-style:italic}
@font-face{font-family:Montserrat;src:url(${font("montserrat.woff2")});font-weight:100 900}
@font-face{font-family:Kufi;src:url(${font("noto-kufi-arabic.woff2")});font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#07090a;color:#f4f6f2;font-family:Montserrat;position:relative;overflow:hidden}
.photo{position:absolute;top:0;right:0;width:640px;height:630px;object-fit:cover;clip-path:polygon(18% 0,100% 0,100% 100%,0 100%)}
.wrap{position:absolute;left:64px;top:64px;width:600px}
.logo{width:132px;height:132px;border-radius:26px}
h1{font:italic 900 72px/0.98 Montserrat;text-transform:uppercase;margin-top:34px}
.ar{font:800 38px/1.5 Kufi;direction:rtl;text-align:left;color:#a7b3ab;margin-top:14px}
.band{position:absolute;left:0;bottom:0;width:1200px;height:16px;background:#5aba00}
</style></head><body>
<img class="photo" src="img/hero-m-960.webp" alt="">
<div class="wrap"><img class="logo" src="img/tmal-logo-192.webp" alt="">
<h1>TrackMania<br>Arab League</h1><p class="ar">الدوري العربي لتراك مانيا</p></div>
<div class="band"></div>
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
