import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.DEMO_URL ?? "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests",
  testMatch: "browser.spec.ts",
  use: { baseURL, channel: process.env.BROWSER_CHANNEL || undefined, colorScheme: "light" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 980 } } },
    { name: "mobile", use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" } },
  ],
  webServer: process.env.DEMO_URL ? undefined : { command: "npm run preview", url: baseURL, reuseExistingServer: true },
  timeout: 45_000,
});
