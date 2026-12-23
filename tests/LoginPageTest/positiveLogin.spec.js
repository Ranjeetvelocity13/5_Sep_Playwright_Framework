import { test, expect } from "../../fixtures/baseFixture.js";
import users from "../../test-data/login/users.json" with { type: "json" };
import env from "../../config/env.config.js";
import { TITLES } from "../../utils/constants/constants.js";

/**
 * Positive Login Scenarios
 * ------------------------------------------------------------------
 * Valid users that ARE able to log in successfully and land on the
 * inventory (Products) page.
 */
test.describe("Login - Positive @regression", () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test("TC_LOGIN_VALID: valid standard user can log in @smoke", async ({
    loginPage,
    inventoryPage,
  }, testInfo) => {
    await test.step("Log in as standard user", async () => {
      await loginPage.login(users.standard.username, users.standard.password);
    });

    await test.step("Verify inventory page is loaded", async () => {
      expect(await inventoryPage.isLoaded()).toBeTruthy();
      await expect(inventoryPage.pageTitle).toHaveText(TITLES.PRODUCTS);
    });

    await testInfo.attach("login-context", {
      body: Buffer.from(
        JSON.stringify(
          {
            username: users.standard.username,
            landingPage: TITLES.PRODUCTS,
            environment: env.name,
          },
          null,
          2,
        ),
      ),
      contentType: "application/json",
    });
  });

  test("TC_LOGIN_PROBLEM: problem user can log in", async ({
    loginPage,
    inventoryPage,
  }) => {
    await test.step("Log in as problem user", async () => {
      await loginPage.login(users.problem.username, users.problem.password);
    });

    await test.step("Verify inventory page is loaded", async () => {
      expect(await inventoryPage.isLoaded()).toBeTruthy();
    });
  });

  test("TC_LOGIN_PERF: performance glitch user can log in", async ({
    loginPage,
    inventoryPage,
  }) => {
    await test.step("Log in as performance glitch user", async () => {
      await loginPage.login(
        users.performance.username,
        users.performance.password,
      );
    });

    await test.step("Verify Products title is shown", async () => {
      await expect(inventoryPage.pageTitle).toHaveText(TITLES.PRODUCTS, {
        timeout: env.timeouts.navigation,
      });
    });
  });
});
