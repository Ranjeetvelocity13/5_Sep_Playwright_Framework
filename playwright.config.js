// @ts-check
import { defineConfig, devices } from "@playwright/test";
import env from "./config/env.config.js";

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */

// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: "./tests",
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : 4,
  globalSetup: "./setup/global-setup.js",
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    // ← SUMMARIES (10.1)
    ["list"], // live console output
    ["html", { outputFolder: "reports/html-report" }], // clickable HTML report
    ["junit", { outputFile: "reports/junit-report/results.xml" }], // Jenkins JUnit report
    ["allure-playwright", { resultsDir: "reports/allure-results" }], // rich report
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: env.baseURL,
    actionTimeout: env.timeouts.action,
    navigationtimout: env.timeouts.navigation,

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    // ← ARTIFACTS (10.2)
    trace: "retain-on-failure", // step-by-step timeline, only if it fails
    screenshot: "only-on-failure", // picture at the moment of failure
    video: "retain-on-failure", // recording, only if it fails
    // launchOptions: {
    //   slowMo: 1000,
    // },
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
