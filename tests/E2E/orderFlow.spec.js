import { test, expect } from "../../fixtures/baseFixture.js";
import env from "../../config/env.config.js";
import { MESSAGES } from "../../utils/constants/constants.js";
import { logger } from "../../utils/logging/logger.js";
import e2eData from "../../test-data/e2e/e2eData.json" with { type: "json" };

// Flow: exercise the full journey from login through cart and checkout to confirmation. Validates the confirmation message and Back Home button.
test("user can complete an order from login to confirmation", async ({
  loginPage,
  inventoryPage,
  cartPage,
  checkoutPage,
  checkoutCompletePage,
}) => {
  await loginPage.open();
  await loginPage.login(env.users.standard, env.password);
  await inventoryPage.addProductToCart(e2eData.orderFlow.product);
  await inventoryPage.goToCart();
  await cartPage.proceedToCheckout();

  await checkoutPage.fillCustomerInfo(
    e2eData.orderFlow.customer.firstName,
    e2eData.orderFlow.customer.lastName,
    e2eData.orderFlow.customer.postalCode,
  );
  await checkoutPage.continue();

  await checkoutPage.finish();

  await expect(checkoutCompletePage.completeHeader).toHaveText(
    MESSAGES.ORDER_COMPLETE_HEADER,
  );
  await expect(checkoutCompletePage.backHomeButton).toBeVisible();
  logger.info("Verified end-to-end order completion");
});
