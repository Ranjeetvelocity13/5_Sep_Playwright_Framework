import { test, expect } from "@playwright/test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { captureScreenshot } from "../../utils/reporting/screenshotUtils.js";

test.describe("Unit: screenshotUtils @unit", () => {
  test("saves a named screenshot and attaches it to the Playwright report", async () => {
    const tempDir = await mkdtemp(path.join(os.tmpdir(), "playwright-shot-"));
    const image = Buffer.from("fake png data");
    const attachments = [];
    let screenshotOptions;

    const page = {
      async screenshot(options) {
        screenshotOptions = options;
        await writeFile(options.path, image);
        return image;
      },
    };
    const testInfo = {
      outputPath: (fileName) => path.join(tempDir, "test-output", fileName),
      async attach(name, attachment) {
        attachments.push({ name, ...attachment });
      },
    };

    try {
      const filePath = await captureScreenshot(page, testInfo, {
        name: "Checkout: Confirmation",
        fullPage: false,
      });

      expect(path.basename(filePath)).toBe("checkout-confirmation.png");
      expect(await readFile(filePath)).toEqual(image);
      expect(screenshotOptions).toEqual({ path: filePath, fullPage: false });
      expect(attachments).toEqual([
        {
          name: "Checkout: Confirmation",
          body: image,
          contentType: "image/png",
        },
      ]);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });
});
