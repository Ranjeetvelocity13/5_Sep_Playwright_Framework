import { test, expect } from "../../fixtures/baseFixture.js";
import loginData from "../../test-data/login/loginData.json" with { type: "json" };
import users from "../../test-data/login/users.json" with { type: "json" };

/**
 * Negative Login Scenarios (Data-Driven)
 * ------------------------------------------------------------------
 * All the ways login SHOULD fail. Test cases are driven from external
 * JSON (test-data/login/loginData.json) so new cases can be added without touching code.
 */
test.describe("Login - Negative @regression", () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test("TC_LOGIN_LOCKED: locked-out user sees lockout error @smoke", async ({
    loginPage,
  }) => {
    await test.step("Attempt login as locked-out user", async () => {
      await loginPage.login(users.lockedOut.username, users.lockedOut.password);
    });

    await test.step("Verify lockout error is shown", async () => {
      expect(await loginPage.getErrorMessage()).toBe(
        users.lockedOut.expectedError,
      );
    });
  });

  test("TC_LOGIN_DISMISS: user can dismiss the login error message", async ({
    loginPage,
  }) => {
    await test.step("Attempt login with invalid user", async () => {
      const { username, password } =
        loginData.invalidCredentials.invalidUsername;
      await loginPage.login(username, password);
      expect(await loginPage.hasError()).toBe(true);
    });

    await test.step("Dismiss the error and verify it disappears", async () => {
      await loginPage.dismissError();
      expect(await loginPage.hasError()).toBe(false);
    });
  });

  // Data-Driven: invalid credentials
  for (const data of Object.values(loginData.invalidCredentials)) {
    test(`${data.testId}: ${data.description}`, async ({ loginPage }) => {
      await test.step(`Attempt login: ${data.description}`, async () => {
        await loginPage.login(data.username, data.password);
      });

      await test.step("Verify expected error message", async () => {
        expect(await loginPage.getErrorMessage()).toBe(data.expectedError);
      });
    });
  }

  // Data-Driven: empty credentials
  for (const data of Object.values(loginData.emptyCredentials)) {
    test(`${data.testId}: ${data.description}`, async ({ loginPage }) => {
      await test.step(`Attempt login: ${data.description}`, async () => {
        await loginPage.login(data.username, data.password);
      });

      await test.step("Verify expected error message", async () => {
        expect(await loginPage.getErrorMessage()).toBe(data.expectedError);
      });
    });
  }
});
