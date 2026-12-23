import { test, expect } from "../../fixtures/baseFixture.js";
import { logger } from "../../utils/logging/logger.js";
import LoginPage from "../../pages/LoginPage.js";
import InventoryPage from "../../pages/InventoryPage.js";

test("TC_LOGIN_LOGOUT", async ({ loggedInPage, inventoryPage, loginPage }) => {
  await expect(loggedInPage).toHaveURL(/inventory/);
  await inventoryPage.logout();
  await expect(loggedInPage).toHaveURL(/saucedemo/);
  await expect(loginPage.loginButton).toBeVisible();
});
