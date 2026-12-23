import { test, expect } from "../../fixtures/baseFixture.js";
import loginData from "../../test-data/login/loginData.json" with { type: "json" };
import users from "../../test-data/login/users.json" with { type: "json" };
import { logger } from "../../utils/logging/logger.js";

const invalidCredentials =
  loginData.invalidCredentials.invalidUsernameAndPassword;

// Flow: open the login page and submit invalid credentials. Validates the visible error and its expected message.
test("invalid credentials display a login error", async ({ loginPage }) => {
  await loginPage.open();
  logger.info(`Opened login page: ${loginPage.page.url()}`);
  await loginPage.login(
    invalidCredentials.username,
    invalidCredentials.password,
  );
  logger.info("Submitted invalid credentials");
  await expect(loginPage.errorMessage).toBeVisible();
  await expect(loginPage.errorMessage).toHaveText(
    invalidCredentials.expectedError,
  );
  logger.info(`Verified error message: ${invalidCredentials.expectedError}`);
});

// Flow: open the login page and sign in with the configured standard user. Validates navigation to inventory.
test("standard user can log in successfully", async ({ loginPage }) => {
  await loginPage.open();
  logger.info(`Opened login page: ${loginPage.page.url()}`);
  await loginPage.login(users.standard.username, users.standard.password);
  logger.info(`Submitted credentials for user: ${users.standard.username}`);
  await expect(loginPage.page).toHaveURL(/inventory\.html/);
  logger.info(
    `Verified successful navigation to inventory page: ${loginPage.page.url()}`,
  );
});
