import { test, expect } from "@playwright/test";
import { readExcel } from "../../utils/data/dataReader.js";

test.describe("Unit: dataReader Excel support @unit", () => {
  test("reads worksheet rows as objects using the first row as headers", async () => {
    const scenarios = await readExcel("login/loginScenarios.xlsx", "Login");

    expect(scenarios).toHaveLength(3);
    expect(scenarios[0]).toEqual({
      testCase: "Valid standard login",
      username: "standard_user",
      password: "secret_sauce",
      expectedOutcome: "success",
      expectedError: "",
    });
  });

  test("reports a requested worksheet that does not exist", async () => {
    await expect(
      readExcel("login/loginScenarios.xlsx", "Missing"),
    ).rejects.toThrow('Worksheet "Missing" not found');
  });
});
