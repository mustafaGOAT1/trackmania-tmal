import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { PAGES, VIEWPORTS, INVITE } from "./pages.js";

// Collect console errors (including CSP violations) for a page load.
function watchErrors(page) {
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

for (const p of PAGES) {
  test.describe(p.name, () => {
    test("document basics: lang, dir, one h1, title, description, canonical", async ({ page }) => {
      const errors = watchErrors(page);
      const res = await page.goto(p.path);
      expect(res.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", p.code);
      await expect(page.locator("html")).toHaveAttribute("dir", p.dir);
      await expect(page.locator("h1")).toHaveCount(1);
      expect((await page.title()).length).toBeGreaterThan(10);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{50,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        `https://mustafagoat1.github.io/trackmania-tmal/${p.path}`,
      );
      await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(3);
      await page.waitForLoadState("networkidle");
      expect(errors, "console errors / CSP violations").toEqual([]);
    });

    test("links: no dead '#', Discord links use the current invite, internal links resolve", async ({ page, request }) => {
      await page.goto(p.path);
      const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      expect(hrefs.filter((h) => h === "#" || h === "")).toEqual([]);
      for (const h of hrefs.filter((h) => /discord\.(gg|com)/.test(h))) expect(h).toBe(INVITE);
      const internal = [...new Set(hrefs.filter((h) => h.startsWith("/trackmania-tmal/")))];
      for (const h of internal) {
        const r = await request.get(h.replace("/trackmania-tmal/", ""));
        expect(r.status(), h).toBe(200);
      }
    });

    for (const vp of VIEWPORTS) {
      test(`no horizontal scroll at ${vp.width}px`, async ({ page }) => {
        await page.setViewportSize(vp);
        await page.goto(p.path);
        await page.evaluate(() => document.fonts.ready);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }

    test("axe: no WCAG 2.2 A/AA violations", async ({ page }) => {
      await page.goto(p.path);
      await page.evaluate(() => document.fonts.ready);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    });
  });
}

test("404 page is served for unknown URLs and is noindex", async ({ page }) => {
  const res = await page.goto("does-not-exist.html");
  expect(res.status()).toBe(404);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
});

test("removed placeholder content stays removed, no em dashes in copy", async ({ page }) => {
  for (const path of ["", "tournament.html", "tracks.html", "campaign.html", "ar/"]) {
    await page.goto(path);
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/Community Voices|Upcoming Events|Tournament Editor|Featured Campaign Creators|Creator Showcase/i);
    expect(text).not.toContain("—");
  }
});

test("sitemap lists every page in both languages", async ({ request }) => {
  const xml = await (await request.get("sitemap.xml")).text();
  for (const p of PAGES) expect(xml).toContain(`<loc>https://mustafagoat1.github.io/trackmania-tmal/${p.path}</loc>`);
});
