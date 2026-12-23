import { test, expect } from "../../fixtures/baseFixture.js";
import { MESSAGES, TITLES } from "../../utils/constants/constants.js";
import e2eData from "../../test-data/e2e/e2eData.json" with { type: "json" };

async function completeCheckout(checkoutPage, checkoutCompletePage, customer) {
  await checkoutPage.fillCustomerInfo(
    customer.firstName,
    customer.lastName,
    customer.postalCode,
  );
  await checkoutPage.continue();
  await expect(checkoutPage.pageTitle).toHaveText(TITLES.CHECKOUT_OVERVIEW);
  await checkoutPage.finish();
  await expect(checkoutCompletePage.completeHeader).toHaveText(
    MESSAGES.ORDER_COMPLETE_HEADER,
  );
}

test.describe("Purchase scenarios @e2e @regression", () => {
  test("TC_E2E_02: remove one cart item and purchase the remaining products", async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    checkoutPage,
    checkoutCompletePage,
  }) => {
    await expect(loggedInPage).toHaveURL(/inventory\.html/);
    const { productsToAdd, productToRemove, productsAfterRemoval, customer } =
      e2eData.removeItemJourney;
    await inventoryPage.addMultipleProducts(productsToAdd);
    expect(await inventoryPage.getCartCount()).toBe(productsToAdd.length);

    await inventoryPage.goToCart();
    await cartPage.removeItem(productToRemove);

    await expect(cartPage.cartItems).toHaveCount(productsAfterRemoval.length);
    expect(await cartPage.getCartItemNames()).toEqual(productsAfterRemoval);
    await cartPage.proceedToCheckout();

    await completeCheckout(checkoutPage, checkoutCompletePage, customer);
  });

  test("TC_E2E_03: reset the cart and complete a fresh purchase", async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    checkoutPage,
    checkoutCompletePage,
  }) => {
    await expect(loggedInPage).toHaveURL(/inventory\.html/);
    const { productsBeforeReset, productAfterReset, customer } =
      e2eData.resetCartJourney;
    await inventoryPage.addMultipleProducts(productsBeforeReset);
    expect(await inventoryPage.getCartCount()).toBe(productsBeforeReset.length);

    await inventoryPage.resetAppState();
    expect(await inventoryPage.getCartCount()).toBe(0);

    await inventoryPage.addProductToCart(productAfterReset);
    expect(await inventoryPage.getCartCount()).toBe(1);
    await inventoryPage.goToCart();
    await expect(cartPage.cartItemNames).toHaveText(productAfterReset);
    await cartPage.proceedToCheckout();

    await completeCheckout(checkoutPage, checkoutCompletePage, customer);
  });

  test("TC_E2E_04: complete two separate purchases in one session", async ({
    loggedInPage,
    inventoryPage,
    cartPage,
    checkoutPage,
    checkoutCompletePage,
  }) => {
    await expect(loggedInPage).toHaveURL(/inventory\.html/);
    const [firstPurchase, secondPurchase] = e2eData.repeatPurchases;

    await inventoryPage.addProductToCart(firstPurchase.product);
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
    await completeCheckout(
      checkoutPage,
      checkoutCompletePage,
      firstPurchase.customer,
    );

    await checkoutCompletePage.backHome();
    await expect(inventoryPage.pageTitle).toHaveText(TITLES.PRODUCTS);
    expect(await inventoryPage.getCartCount()).toBe(0);

    await inventoryPage.addProductToCart(secondPurchase.product);
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
    await completeCheckout(
      checkoutPage,
      checkoutCompletePage,
      secondPurchase.customer,
    );
  });
});
