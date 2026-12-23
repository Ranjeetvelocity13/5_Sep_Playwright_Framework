import { test, expect } from "../../fixtures/baseFixture.js";
import productsData from "../../test-data/inventory/products.json" with { type: "json" };
import { SORT_OPTIONS, TITLES } from "../../utils/constants/constants.js";
import { logger } from "../../utils/logging/logger.js";

//JIRA
test.describe("Inventory / Products Module @regression", () => {
  // All tests here need an authenticated session
  test.beforeEach(async ({ loggedInPage }) => {
    // loggedInPage fixture already logs in and lands on inventory page
    void loggedInPage;
  });

  test("TC_INV_01: inventory page title and product count @smoke", async ({
    inventoryPage,
  }) => {
    const expectedProductCount = productsData.products.length;
    logger.info("Starting inventory page title and product count verification");
    await expect(inventoryPage.pageTitle).toHaveText(TITLES.PRODUCTS);
    expect(await inventoryPage.getProductCount()).toBe(expectedProductCount);
    logger.info(
      `Verified inventory title "${TITLES.PRODUCTS}" and product count ${expectedProductCount}`,
    );
  });

  test("TC_INV_02: every product has a name, price and image", async ({
    inventoryPage,
  }) => {
    logger.info("Starting inventory product elements verification");
    const count = await inventoryPage.getProductCount();
    expect(await inventoryPage.count(inventoryPage.itemNames)).toBe(count);
    expect(await inventoryPage.count(inventoryPage.itemPrices)).toBe(count);
    expect(await inventoryPage.count(inventoryPage.itemImages)).toBe(count);
    logger.info(`Verified names, prices, and images for ${count} products`);
  });

  // test("TC_INV_03: all expected product names are present", async ({
  //   inventoryPage,
  // }) => {
  //   logger.info("Starting expected inventory product names verification");
  //   const names = await inventoryPage.getProductNames();
  //   const expectedNames = productsData.products.map((p) => p.name);
  //   await expect(names.sort()).toEqual(expectedNames.sort());
  //   logger.info(`Verified ${names.length} expected product names`);
  // });

  // test("TC_INV_04: sort products Name A to Z @smoke", async ({
  //   inventoryPage,
  // }) => {
  //   logger.info("Starting name A to Z sorting verification");
  //   await inventoryPage.sortBy(SORT_OPTIONS.NAME_A_TO_Z);
  //   const names = await inventoryPage.getProductNames();
  //   const sorted = [...names].sort((a, b) => a.localeCompare(b));
  //   expect(names).toEqual(sorted);
  //   logger.info(`Verified name A to Z sorting: ${names.join(", ")}`);
  // });

  // test("TC_INV_05: sort products Name Z to A", async ({ inventoryPage }) => {
  //   logger.info("Starting name Z to A sorting verification");
  //   await inventoryPage.sortBy(SORT_OPTIONS.NAME_Z_TO_A);
  //   const names = await inventoryPage.getProductNames();
  //   const sorted = [...names].sort((a, b) => b.localeCompare(a));
  //   expect(names).toEqual(sorted);
  //   logger.info(`Verified name Z to A sorting: ${names.join(", ")}`);
  // });

  // test("TC_INV_06: sort products Price low to high", async ({
  //   inventoryPage,
  // }) => {
  //   logger.info("Starting price low to high sorting verification");
  //   await inventoryPage.sortBy(SORT_OPTIONS.PRICE_LOW_TO_HIGH);
  //   const prices = await inventoryPage.getProductPrices();
  //   const sorted = [...prices].sort((a, b) => a - b);
  //   expect(prices).toEqual(sorted);
  //   logger.info(`Verified low to high price sorting: ${prices.join(", ")}`);
  // });

  // test("TC_INV_07: sort products Price high to low", async ({
  //   inventoryPage,
  // }) => {
  //   logger.info("Starting price high to low sorting verification");
  //   await inventoryPage.sortBy(SORT_OPTIONS.PRICE_HIGH_TO_LOW);
  //   const prices = await inventoryPage.getProductPrices();
  //   const sorted = [...prices].sort((a, b) => b - a);
  //   expect(prices).toEqual(sorted);
  //   logger.info(`Verified high to low price sorting: ${prices.join(", ")}`);
  // });

  // test("TC_INV_08: add single product updates cart badge @smoke", async ({
  //   inventoryPage,
  // }) => {
  //   logger.info("Starting add single product to cart verification");
  //   const productName = productsData.singleProductName;
  //   await inventoryPage.addProductToCart(productName);
  //   expect(await inventoryPage.getCartCount()).toBe(1);
  //   logger.info(`Verified ${productName} increased cart badge count to 1`);
  // });

  // test("TC_INV_09: add multiple products updates cart badge", async ({
  //   inventoryPage,
  // }) => {
  //   const productNames = productsData.multipleTestProducts;
  //   logger.info(
  //     `Starting add multiple products verification: ${productNames.join(", ")}`,
  //   );
  //   await inventoryPage.addMultipleProducts(productNames);
  //   expect(await inventoryPage.getCartCount()).toBe(productNames.length);
  //   logger.info(
  //     `Verified cart badge count increased to ${productNames.length}`,
  //   );
  // });

  // test("TC_INV_10: remove product from inventory decreases badge", async ({
  //   inventoryPage,
  // }) => {
  //   const productName = productsData.singleProductName;
  //   logger.info("Starting remove product from inventory verification");
  //   await inventoryPage.addProductToCart(productName);
  //   expect(await inventoryPage.getCartCount()).toBe(1);
  //   await inventoryPage.removeProductFromCart(productName);
  //   expect(await inventoryPage.getCartCount()).toBe(0);
  //   logger.info(
  //     `Verified removing ${productName} returned cart badge from 1 to 0`,
  //   );
  // });

  // test("TC_INV_11: open product details page", async ({
  //   inventoryPage,
  //   page,
  // }) => {
  //   const productName = productsData.singleProductName;
  //   logger.info("Starting product details page verification");
  //   await inventoryPage.openProductDetails(productName);
  //   expect(page.url()).toContain("inventory-item.html");
  //   await expect(page.locator(".inventory_details_name")).toHaveText(
  //     productName,
  //   );
  //   logger.info(`Verified ${productName} product details page`);
  // });

  // test("TC_INV_12: open Sauce Labs Bike Light details", async ({
  //   inventoryPage,
  //   page,
  // }) => {
  //   const product = productsData.bikeLightDetails;
  //   logger.info("Starting detailed Sauce Labs Bike Light verification");
  //   await inventoryPage.openProductDetails(product.name);

  //   await expect(page.locator(".inventory_details_name")).toHaveText(
  //     product.name,
  //   );
  //   await expect(page.locator(".inventory_details_desc")).toHaveText(
  //     product.description,
  //   );
  //   await expect(page.locator(".inventory_details_price")).toHaveText(
  //     product.priceText,
  //   );
  //   await expect(
  //     page.getByRole("button", { name: "Add to cart" }),
  //   ).toBeVisible();
  //   logger.info(
  //     `Verified ${product.name} name, description, price, and Add to cart button`,
  //   );
  // });

  // test("TC_INV_13: multiple products are added to the cart", async ({
  //   inventoryPage,
  //   cartPage,
  // }) => {
  //   logger.info(
  //     `Starting cart scenario with ${productsData.cartTestProducts.length} products`,
  //   );
  //   await inventoryPage.addMultipleProducts(productsData.cartTestProducts);

  //   expect(await inventoryPage.getCartCount()).toBe(
  //     productsData.cartTestProducts.length,
  //   );
  //   logger.info(
  //     `Verified cart badge count: ${productsData.cartTestProducts.length}`,
  //   );

  //   await inventoryPage.goToCart();
  //   const cartProductNames = await cartPage.getCartItemNames();
  //   expect(cartProductNames).toEqual(productsData.cartTestProducts);
  //   logger.info(`Verified cart contents: ${cartProductNames.join(", ")}`);
  // });

  // // Data-Driven: every product shows its expected price
  // for (const product of productsData.products) {
  //   test(`TC_INV_14: "${product.name}" displays the correct price`, async ({
  //     inventoryPage,
  //   }) => {
  //     logger.info(`Starting price verification for ${product.name}`);
  //     expect(await inventoryPage.getProductPrice(product.name)).toBe(
  //       product.price,
  //     );
  //     logger.info(
  //       `Verified ${product.name} displays price $${product.price.toFixed(2)}`,
  //     );
  //   });
  // }

  // test("TC_INV_15: reset app state clears the cart badge", async ({
  //   inventoryPage,
  // }) => {
  //   logger.info("Starting reset app state verification");
  //   const productNames = productsData.resetTestProducts;
  //   await inventoryPage.addMultipleProducts(productNames);
  //   expect(await inventoryPage.getCartCount()).toBe(productNames.length);
  //   await inventoryPage.resetAppState();
  //   expect(await inventoryPage.getCartCount()).toBe(0);
  //   logger.info("Verified reset app state cleared the cart badge");
  // });
});
