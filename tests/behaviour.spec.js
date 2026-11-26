import { test, expect } from "@playwright/test";

test.describe("mobile menu", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("opens, closes with Escape and returns focus to the toggle", async ({ page }) => {
    await page.goto("");
    const toggle = page.locator(".menu-toggle");
    const nav = page.locator("#site-nav");
    await expect(nav).toBeHidden();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(nav).toBeVisible();
    await nav.getByRole("link").first().focus();
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(nav).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test("works without JavaScript: full nav shown, toggle hidden", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } });
    const page = await ctx.newPage();
    await page.goto("");
    await expect(page.locator("#site-nav")).toBeVisible();
    await expect(page.locator(".menu-toggle")).toBeHidden();
    await ctx.close();
  });
});

test("desktop nav marks the current page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("ar/faq.html");
  await expect(page.locator('#site-nav a[aria-current="page"]')).toHaveAttribute("href", "/trackmania-tmal/ar/faq.html");
});

test("language switch keeps the same page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("rules.html");
  await page.locator(".site-nav .lang-switch").click();
  await expect(page).toHaveURL(/\/ar\/rules\.html$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

test("skip link first, then a visible solid focus ring", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  expect(outline).toBe("solid");
});

test("Saturday races show as paused, with no next-race countdown", async ({ page }) => {
  for (const path of ["", "tournament.html", "ar/", "ar/tournament.html"]) {
    await page.goto(path);
    await expect(page.locator(".chip-paused").first()).toBeVisible();
    await expect(page.locator("[data-next-race]")).toHaveCount(0);
  }
  await page.goto("faq.html");
  await expect(page.locator("body")).toContainText("paused");
});

test("hero photo is the LCP candidate: eager, high priority, with real alt text", async ({ page }) => {
  await page.goto("");
  const img = page.locator(".hero-media img");
  await expect(img).toHaveAttribute("fetchpriority", "high");
  expect((await img.getAttribute("alt")).length).toBeGreaterThan(20);
  expect(await img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
});

test("every content image has alt text and below-the-fold photos lazy-load", async ({ page }) => {
  for (const path of ["", "tracks.html", "ar/"]) {
    await page.goto(path);
    const imgs = await page.locator("main img").evaluateAll((els) => els.map((e) => ({ alt: e.getAttribute("alt"), lazy: e.loading, hero: !!e.closest(".hero, .page-hero"), deco: e.classList.contains("join-logo") })));
    for (const i of imgs) {
      expect(i.alt).not.toBeNull();
      if (!i.deco) expect(i.alt.length).toBeGreaterThan(10);
      if (!i.hero) expect(i.lazy).toBe("lazy");
    }
  }
});

test("hero settle animation is off under reduced motion", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("");
  expect(await page.locator(".hero-media img").evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  await ctx.close();
});

test("nextSaturday() picks the right date", async ({ page }) => {
  await page.goto("");
  const r = await page.evaluate(async () => {
    const { nextSaturday } = await import("./assets/js/site.js");
    const iso = (d) => d.toISOString();
    return {
      // Wed 2026-11-25 12:00Z, race 19:00Z: Sat 2026-11-28 19:00Z
      midweek: iso(nextSaturday(Date.UTC(2026, 10, 25, 12), "19:00")),
      // Sat 2026-11-28 20:00Z, race still running (2h): same day
      during: iso(nextSaturday(Date.UTC(2026, 10, 28, 20), "19:00")),
      // Sat 2026-11-28 22:00Z, race over: next Saturday
      after: iso(nextSaturday(Date.UTC(2026, 10, 28, 22), "19:00")),
      // No fixed start time: a Saturday in local time
      dayOnly: nextSaturday(Date.UTC(2026, 10, 25, 12), null).getDay(),
    };
  });
  expect(r.midweek).toBe("2026-11-28T19:00:00.000Z");
  expect(r.during).toBe("2026-11-28T19:00:00.000Z");
  expect(r.after).toBe("2026-12-05T19:00:00.000Z");
  expect(r.dayOnly).toBe(6);
});
