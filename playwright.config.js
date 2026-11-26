import { defineConfig } from "@playwright/test";

const PORT = 4173;
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}/trackmania-tmal/`,
    // System Chrome: no browser download needed locally, preinstalled on GitHub runners.
    channel: "chrome",
  },
  webServer: {
    command: "node scripts/serve.mjs",
    env: { PORT: String(PORT) },
    url: `http://127.0.0.1:${PORT}/trackmania-tmal/`,
    reuseExistingServer: !process.env.CI,
  },
});
