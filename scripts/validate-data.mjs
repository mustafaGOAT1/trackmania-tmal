// Checks the content data before a build: both languages have the same keys,
// no em dashes in copy, and results/maps entries have the required fields.
import { readFileSync } from "node:fs";

const read = (p) => JSON.parse(readFileSync(new URL(`../src/_data/${p}`, import.meta.url), "utf8"));
const errors = [];

function shape(v) {
  if (Array.isArray(v)) return v.map(shape);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])]));
  return typeof v;
}
function walkStrings(v, path, fn) {
  if (typeof v === "string") return fn(v, path);
  if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walkStrings(x, `${path}.${k}`, fn);
}

const en = read("i18n/en.json");
const ar = read("i18n/ar.json");
if (JSON.stringify(shape(en)) !== JSON.stringify(shape(ar))) errors.push("i18n/en.json and i18n/ar.json do not have the same keys and list lengths");
for (const [name, dict] of [["en", en], ["ar", ar]]) {
  walkStrings(dict, name, (s, path) => {
    if (s.includes("—")) errors.push(`${path}: contains an em dash`);
    if (!s.trim()) errors.push(`${path}: empty string`);
  });
}

const results = read("results.json");
if (!Array.isArray(results)) errors.push("results.json must be an array");
else results.forEach((r, i) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date ?? "")) errors.push(`results[${i}].date must be YYYY-MM-DD`);
  if (!r.winner) errors.push(`results[${i}].winner is required`);
});

const maps = read("maps.json");
if (!Array.isArray(maps)) errors.push("maps.json must be an array");
else maps.forEach((m, i) => {
  if (!m.name) errors.push(`maps[${i}].name is required`);
  if (!m.author) errors.push(`maps[${i}].author is required`);
  if (m.url && !/^https:\/\//.test(m.url)) errors.push(`maps[${i}].url must be https`);
});

if (errors.length) { console.error(errors.map((e) => `  x ${e}`).join("\n")); process.exit(1); }
console.log("Data OK");
