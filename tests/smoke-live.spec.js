// The post-deploy health check, run here against the local build so we know it passes a good
// build and catches a stale or broken one.
import { test, expect } from "@playwright/test";
import { checkPage, PAGES } from "../scripts/smoke-live.mjs";
import { assetHash } from "../scripts/lib/asset-hash.mjs";
import site from "../src/_data/site.js";

const cssHash = assetHash("css/site.css");

test("smoke check passes every page of the fresh local build", async ({ request }) => {
  for (const page of PAGES) {
    const res = await request.get(page.path);
    expect(res.status(), page.path).toBe(200);
    expect(checkPage(await res.text(), { ...page, cssHash, invite: site.discordInvite }), page.path).toEqual([]);
  }
});

test("smoke check flags an old build, wrong language and missing invite", () => {
  const stale = '<html lang="en"><link href="/assets/css/site.css?v=0000000000"><h1>x</h1>';
  const problems = checkPage(stale, { lang: "ar", cssHash, invite: site.discordInvite });
  expect(problems.join(" ")).toMatch(/lang="ar"/);
  expect(problems.join(" ")).toMatch(/old build/);
  expect(problems.join(" ")).toMatch(/invite/);
});
