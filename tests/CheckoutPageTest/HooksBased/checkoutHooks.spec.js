import { test, expect } from "@playwright/test";
import checkoutData from "../../../test-data/checkout/checkoutData.json" with { type: "json" };
import { TITLES, MESSAGES } from "../../../utils/constants/constants.js";
import dataGenerator from "../../../utils/data/dataGenerator.js";
import LoginPage from "../../../pages/LoginPage.js";
import InventoryPage from "../../../pages/InventoryPage.js";
import CartPage from "../../../pages/CartPage.js";
import CheckoutPage from "../../../pages/CheckoutPage.js";
import CheckoutCompletePage from "../../../pages/CheckoutCompletePage.js";
import env from "../../../config/env.config.js";

function createPageObjects(page) {
  return {
    loginPage: new LoginPage(page),
    inventoryPage: new InventoryPage(page),
    cartPage: new CartPage(page),
    checkoutPage: new CheckoutPage(page),
    checkoutCompletePage: new CheckoutCompletePage(page),
  };
}

test.describe("Checkout Module using Playwright hooks @regression @hooks", () => {
  test.beforeEach(async ({ page }) => {
    const { loginPage, inventoryPage, cartPage } = createPageObjects(page);
    await loginPage.open();
    await loginPage.login(env.users.standard, env.password);
    await inventoryPage.addProductToCart("Sauce Labs Backpack");
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
  });

  for (const customer of checkoutData.validCustomers) {
    test(`${customer.testId}: complete order - ${customer.description} @smoke`, async ({
      page,
    }) => {
      const { checkoutPage, checkoutCompletePage } = createPageObjects(page);

      await test.step("Fill customer information and continue", async () => {
        await checkoutPage.fillCustomerInfo(
          customer.firstName,
          customer.lastName,
          customer.postalCode,
        );
        await checkoutPage.continue();
      });

      await test.step("Verify overview page then finish order", async () => {
        await expect(checkoutPage.pageTitle).toHaveText(
          TITLES.CHECKOUT_OVERVIEW,
        );
        await checkoutPage.finish();
      });

      await test.step("Verify order confirmation", async () => {
        expect.soft(await checkoutCompletePage.isOrderComplete()).toBeTruthy();
        expect
          .soft(await checkoutCompletePage.getHeaderText())
          .toBe(MESSAGES.ORDER_COMPLETE_HEADER);
      });
    });
  }

  for (const customer of checkoutData.invalidCustomers) {
    test(`${customer.testId}: validation - ${customer.description}`, async ({
      page,
    }) => {
      const { checkoutPage } = createPageObjects(page);
      await checkoutPage.fillCustomerInfo(
        customer.firstName,
        customer.lastName,
        customer.postalCode,
      );
      await checkoutPage.continue();
      expect(await checkoutPage.getErrorMessage()).toBe(customer.expectedError);
    });
  }

  test("TC_CHECKOUT_SUMMARY: order summary total = subtotal + tax", async ({
    page,
  }) => {
    const { checkoutPage } = createPageObjects(page);
    const customer = checkoutData.validCustomers[0];
    await checkoutPage.fillCustomerInfo(
      customer.firstName,
      customer.lastName,
      customer.postalCode,
    );
    await checkoutPage.continue();
    const subtotal = await checkoutPage.getSubtotal();
    const tax = await checkoutPage.getTax();
    const total = await checkoutPage.getTotal();
    expect(Number((subtotal + tax).toFixed(2))).toBe(total);
  });

  test("TC_CHECKOUT_CANCEL: cancel on info step returns to cart", async ({
    page,
  }) => {
    const { checkoutPage, cartPage } = createPageObjects(page);
    await checkoutPage.cancel();
    await expect(cartPage.pageTitle).toHaveText(TITLES.YOUR_CART);
  });

  test("TC_CHECKOUT_BACKHOME: back home after order returns to inventory", async ({
    page,
  }) => {
    const { checkoutPage, checkoutCompletePage, inventoryPage } =
      createPageObjects(page);
    const customer = checkoutData.validCustomers[0];
    await checkoutPage.fillCustomerInfo(
      customer.firstName,
      customer.lastName,
      customer.postalCode,
    );
    await checkoutPage.continue();
    await checkoutPage.finish();
    expect(await checkoutCompletePage.isOrderComplete()).toBeTruthy();
    await checkoutCompletePage.backHome();
    expect.soft(await inventoryPage.isLoaded()).toBeTruthy();
    expect.soft(await inventoryPage.getCartCount()).toBe(0);
  });

  test("TC_CHECKOUT_CONFIRM_TEXT: confirmation text is displayed", async ({
    page,
  }) => {
    const { checkoutPage, checkoutCompletePage } = createPageObjects(page);
    const customer = checkoutData.validCustomers[0];
    await checkoutPage.fillCustomerInfo(
      customer.firstName,
      customer.lastName,
      customer.postalCode,
    );
    await checkoutPage.continue();
    await checkoutPage.finish();
    expect(await checkoutCompletePage.getCompleteText()).toBe(
      MESSAGES.ORDER_COMPLETE_TEXT,
    );
  });

  test("TC_CHECKOUT_RANDOM: complete order with randomly generated customer data", async ({
    page,
  }) => {
    const { checkoutPage, checkoutCompletePage } = createPageObjects(page);
    const customer = dataGenerator.customer();
    await checkoutPage.fillCustomerInfo(
      customer.firstName,
      customer.lastName,
      customer.postalCode,
    );
    await checkoutPage.continue();
    await checkoutPage.finish();
    expect(await checkoutCompletePage.isOrderComplete()).toBeTruthy();
  });
});
