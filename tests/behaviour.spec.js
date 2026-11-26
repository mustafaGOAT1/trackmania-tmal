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

test.describe("hero car motion", () => {
  test("paused when the user prefers reduced motion", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("");
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.querySelector(".racing-line").animationsPaused())).toBe(true);
    // A parked car sits on the line; the moving one stays hidden.
    await expect(page.locator(".car-static")).toBeVisible();
    expect(await page.locator(".car-anim").evaluate((el) => getComputedStyle(el).visibility)).toBe("hidden");
    await ctx.close();
  });

  test("runs when motion is allowed and the hero is visible", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "no-preference" });
    const page = await ctx.newPage();
    await page.goto("");
    await expect
      .poll(() => page.evaluate(() => document.querySelector(".racing-line").animationsPaused()))
      .toBe(false);
    await ctx.close();
  });
});

test("next race shows a real Saturday in the page language", async ({ page }) => {
  await page.goto("");
  await expect(page.locator("[data-next-day]")).toHaveText(/Saturday/);
  await page.goto("ar/");
  await expect(page.locator("[data-next-day]")).toHaveText(/السبت/);
  // Western digits in Arabic, matching the build-time numbers.
  await expect(page.locator("[data-next-day]")).not.toHaveText(/[٠-٩]/);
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
