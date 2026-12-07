// Short content hash of a file in src/assets, used as ?v= so browsers fetch new CSS/JS
// right after a deploy instead of reusing GitHub Pages' cached copy (max-age 10 min).
// Shared by eleventy.config.js (to write the URLs) and scripts/smoke-live.mjs (to confirm the new deploy is live).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export const assetHash = (path) =>
  createHash("sha256").update(readFileSync(new URL(`../../src/assets/${path}`, import.meta.url))).digest("hex").slice(0, 10);
