import { test, expect } from "../../fixtures/baseFixture.js";
import { readExcel } from "../../utils/data/dataReader.js";
import { logger } from "../../utils/logging/logger.js";

const loginScenarios = await readExcel("login/loginScenarios.xlsx", "Login");

for (const scenario of loginScenarios) {
  test(`Excel login scenario: ${scenario.testCase}`, async ({ loginPage }) => {
    logger.info(`Starting Excel login scenario: ${scenario.testCase}`);

    await loginPage.open();
    logger.info(`Opened login page: ${loginPage.page.url()}`);

    await loginPage.login(scenario.username, scenario.password);
    logger.info(
      `Submitted credentials for Excel scenario: ${scenario.testCase}`,
    );

    if (scenario.expectedOutcome === "success") {
      await expect(loginPage.page).toHaveURL(/inventory\.html/);
      logger.info(`Verified successful login for: ${scenario.testCase}`);
    } else {
      await expect(loginPage.errorMessage).toHaveText(scenario.expectedError);
      logger.info(
        `Verified login error for ${scenario.testCase}: ${scenario.expectedError}`,
      );
    }
  });
}
