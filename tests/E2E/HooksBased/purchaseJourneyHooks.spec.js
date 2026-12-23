import { test, expect } from "@playwright/test";
import env from "../../../config/env.config.js";
import e2eData from "../../../test-data/e2e/e2eData.json" with { type: "json" };
import {
  MESSAGES,
  SORT_OPTIONS,
  TITLES,
} from "../../../utils/constants/constants.js";
import LoginPage from "../../../pages/LoginPage.js";
import InventoryPage from "../../../pages/InventoryPage.js";
import CartPage from "../../../pages/CartPage.js";
import CheckoutPage from "../../../pages/CheckoutPage.js";
import CheckoutCompletePage from "../../../pages/CheckoutCompletePage.js";

function createPageObjects(page) {
  return {
    loginPage: new LoginPage(page),
    inventoryPage: new InventoryPage(page),
    cartPage: new CartPage(page),
    checkoutPage: new CheckoutPage(page),
    checkoutCompletePage: new CheckoutCompletePage(page),
  };
}

test.describe("E2E purchase journey using hooks @e2e @hooks", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("TC_E2E_HOOKS_01: complete a purchase from login through confirmation", async ({
    page,
  }) => {
    const {
      loginPage,
      inventoryPage,
      cartPage,
      checkoutPage,
      checkoutCompletePage,
    } = createPageObjects(page);
    const { products, customer } = e2eData.purchaseJourney;

    await test.step("Log in and verify the products page", async () => {
      await loginPage.login(env.users.standard, env.password);
      await expect(inventoryPage.pageTitle).toHaveText(TITLES.PRODUCTS);
    });

    await test.step("Sort products and add the selected items", async () => {
      await inventoryPage.sortBy(SORT_OPTIONS.PRICE_LOW_TO_HIGH);
      await inventoryPage.addMultipleProducts(products);
      expect(await inventoryPage.getCartCount()).toBe(products.length);
    });

    await test.step("Verify cart contents", async () => {
      await inventoryPage.goToCart();
      await expect(cartPage.pageTitle).toHaveText(TITLES.YOUR_CART);
      expect(await cartPage.getCartItemNames()).toEqual(products);
      await cartPage.proceedToCheckout();
    });

    await test.step("Enter customer information and verify order total", async () => {
      await expect(checkoutPage.pageTitle).toHaveText(TITLES.CHECKOUT_INFO);
      await checkoutPage.fillCustomerInfo(
        customer.firstName,
        customer.lastName,
        customer.postalCode,
      );
      await checkoutPage.continue();
      await expect(checkoutPage.pageTitle).toHaveText(TITLES.CHECKOUT_OVERVIEW);

      const expectedTotal = Number(
        (
          (await checkoutPage.getSubtotal()) + (await checkoutPage.getTax())
        ).toFixed(2),
      );
      expect(await checkoutPage.getTotal()).toBe(expectedTotal);
    });

    await test.step("Complete the order and return home", async () => {
      await checkoutPage.finish();
      await expect(checkoutCompletePage.completeHeader).toHaveText(
        MESSAGES.ORDER_COMPLETE_HEADER,
      );
      await checkoutCompletePage.backHome();
      await expect(inventoryPage.pageTitle).toHaveText(TITLES.PRODUCTS);
      expect(await inventoryPage.getCartCount()).toBe(0);
    });
  });
});
