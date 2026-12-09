import { defineConfig, devices } from "@playwright/test";
import { env } from "./config/env.js";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  reporter: process.env.CI
    ? [
        ["list"],
        ["allure-playwright", { resultsDir: "allure-results" }],
        ["html", { outputFolder: "playwright-report", open: "never" }],
      ]
    : [
        ["list"],
        ["allure-playwright", { resultsDir: "allure-results" }],
      ],
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: process.env.CI ? 45_000 : 30_000,
  failOnFlakyTests: Boolean(process.env.CI),
  expect: {
    timeout: process.env.CI ? 10_000 : 5_000,
  },
  use: {
    baseURL: env.githubBaseUrl,
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    screenshot: "only-on-failure",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
