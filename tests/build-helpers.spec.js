// Cache-busting asset URLs and safe JSON-LD output.
import { test, expect } from "@playwright/test";
import { assetHash, jsonld } from "../eleventy.config.js";

test("jsonld() cannot be broken out of with </script>", () => {
  const out = jsonld({ name: '</script><script>alert(1)</script>', q: "a & b > c" });
  expect(out).not.toContain("<");
  expect(out).not.toContain(">");
  expect(JSON.parse(out)).toEqual({ name: '</script><script>alert(1)</script>', q: "a & b > c" }); // still valid, same data
});

test("CSS and JS are linked with a content hash that matches the built file", async ({ page, request }) => {
  await page.goto("");
  const css = await page.locator('link[rel="stylesheet"]').first().getAttribute("href");
  const js = await page.locator('script[type="module"]').getAttribute("src");
  expect(css).toMatch(new RegExp(`/assets/css/site\\.css\\?v=${assetHash("css/site.css")}$`));
  expect(js).toMatch(new RegExp(`/assets/js/site\\.js\\?v=${assetHash("js/site.js")}$`));
  for (const url of [css, js]) expect((await request.get(url)).status()).toBe(200);
});

test("every JSON-LD block on home and FAQ parses", async ({ page }) => {
  for (const path of ["", "faq.html", "ar/faq.html"]) {
    await page.goto(path);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocks.length).toBeGreaterThan(0);
    for (const b of blocks) expect(() => JSON.parse(b)).not.toThrow();
  }
});
