// Post-deploy health check: fetches the live site and confirms the NEW build is being served.
// Runs in GitHub Actions after deploy-pages. Exit 1 (and a failed-run email) if the site is down,
// a page is broken, or the old build is still served after ~10 minutes.
// Usage: node scripts/smoke-live.mjs [baseUrl]
import { pathToFileURL } from "node:url";
import site from "../src/_data/site.js";
import { assetHash } from "./lib/asset-hash.mjs";
import { fetchWithRetry } from "./lib/fetch-retry.mjs";

export const PAGES = [
  { path: "", lang: "en" },
  { path: "ar/", lang: "ar" },
  { path: "tournament.html", lang: "en" },
  { path: "ar/tournament.html", lang: "ar" },
  { path: "faq.html", lang: "en" },
];

// Returns a list of problems with one page's HTML (empty list = healthy).
export function checkPage(html, { lang, cssHash, invite }) {
  const problems = [];
  if (!html.includes(`<html lang="${lang}"`)) problems.push(`missing <html lang="${lang}">`);
  if (!html.includes(`site.css?v=${cssHash}`)) problems.push(`old build (expected site.css?v=${cssHash})`);
  if (!html.includes(invite)) problems.push("Discord invite link missing");
  if (!/<h1[\s>]/.test(html)) problems.push("no <h1>");
  return problems;
}

async function main() {
  const base = (process.argv[2] ?? site.url).replace(/\/$/, "");
  const cssHash = assetHash("css/site.css");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let pending = PAGES;
  for (let round = 1; round <= 20 && pending.length; round++) {
    const failed = [];
    for (const page of pending) {
      const url = `${base}/${page.path}?smoke=${Date.now()}`; // query string bypasses the CDN cache
      try {
        const res = await fetchWithRetry(url, { timeoutMs: 15000 });
        const problems = res.ok ? checkPage(await res.text(), { ...page, cssHash, invite: site.discordInvite }) : [`HTTP ${res.status}`];
        if (problems.length) failed.push({ ...page, problems });
      } catch (err) {
        failed.push({ ...page, problems: [err.message] });
      }
    }
    for (const f of failed) console.warn(`round ${round}: /${f.path}: ${f.problems.join("; ")}`);
    pending = failed;
    if (pending.length) await sleep(30000);
  }
  if (pending.length) {
    console.error(`Live site check FAILED for: ${pending.map((p) => `/${p.path}`).join(", ")}`);
    process.exit(1);
  }
  console.log(`Live site OK: ${PAGES.length} pages serve the new build (site.css?v=${cssHash}).`);
}

// Run only when called directly (tests import checkPage without hitting the network).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
