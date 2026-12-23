import { test as base, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import env from "../config/env.config.js";
import LoginPage from "../pages/LoginPage.js";
import InventoryPage from "../pages/InventoryPage.js";
import CheckoutPage from "../pages/CheckoutPage.js";
import CheckoutCompletePage from "../pages/CheckoutCompletePage.js";
import CartPage from "../pages/CartPage.js";

/**
 * @typedef {import("../pages/LoginPage.js").default} LoginPageType
 * @typedef {import("../pages/InventoryPage.js").default} InventoryPageType
 * @typedef {import("../pages/CartPage.js").default} CartPageType
 * @typedef {import("../pages/CheckoutPage.js").default} CheckoutPageType
 * @typedef {import("../pages/CheckoutCompletePage.js").default} CheckoutCompletePageType
 */

/**
 * @typedef {Object} CustomFixtures
 * @property {LoginPageType} loginPage
 * @property {InventoryPageType} inventoryPage
 * @property {CartPageType} cartPage
 * @property {CheckoutPageType} checkoutPage
 * @property {CheckoutCompletePageType} checkoutCompletePage
 * @property {import("@playwright/test").Page} loggedInPage
 */

/**
 * @typedef {import("@playwright/test").PlaywrightTestArgs &
 *   import("@playwright/test").PlaywrightTestOptions &
 *   CustomFixtures} TestFixtures
 * @typedef {import("@playwright/test").PlaywrightWorkerArgs &
 *   import("@playwright/test").PlaywrightWorkerOptions} WorkerFixtures
 */

/** @type {import("@playwright/test").TestType<TestFixtures, WorkerFixtures>} */
const test = base.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  checkoutCompletePage: async ({ page }, use) => {
    await use(new CheckoutCompletePage(page));
  },

  /**
   * Auto-login fixture.
   * Logs in as the standard user and lands on the inventory page.
   * Use this in tests that require an authenticated state.
   */
  loggedInPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(env.users.standard, env.password);
    await page.waitForURL(/inventory/);
    await use(page);
  },
});

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    // i.e. the test failed
    const screenshot = await page.screenshot({ fullPage: true });
    await testInfo.attach("failure-screenshot", {
      body: screenshot,
      contentType: "image/png",
    });
  }
});

export { test, expect };
