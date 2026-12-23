import path from "node:path";
import { ensureDirectory, createSafeFileName } from "../files/fileUtils.js";

/**
 * Capture a named screenshot, save it in this test's output directory, and
 * attach it to the Playwright report.
 *
 * @param {import("@playwright/test").Page} page
 * @param {import("@playwright/test").TestInfo} testInfo
 * @param {{name?: string, fullPage?: boolean}} [options]
 * @returns {Promise<string>} The absolute path to the saved screenshot.
 */
export async function captureScreenshot(
  page,
  testInfo,
  { name = "screenshot", fullPage = true } = {},
) {
  const fileName = `${createSafeFileName(name)}.png`;
  const filePath = testInfo.outputPath(fileName);
  await ensureDirectory(path.dirname(filePath));

  const image = await page.screenshot({ path: filePath, fullPage });
  await testInfo.attach(name, { body: image, contentType: "image/png" });

  return filePath;
}

export default { captureScreenshot };
