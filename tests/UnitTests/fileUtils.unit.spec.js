import { test, expect } from "@playwright/test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  createSafeFileName,
  ensureDirectory,
  writeJsonFile,
} from "../../utils/files/fileUtils.js";

test.describe("Unit: fileUtils @unit", () => {
  test("creates nested directories and returns an absolute path", async () => {
    const tempDir = await mkdtemp(path.join(os.tmpdir(), "playwright-utils-"));

    try {
      const directoryPath = await ensureDirectory(
        path.join(tempDir, "reports", "metadata"),
      );
      expect(directoryPath).toBe(path.resolve(directoryPath));
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  test("writes formatted JSON and returns its absolute path", async () => {
    const tempDir = await mkdtemp(path.join(os.tmpdir(), "playwright-utils-"));

    try {
      const filePath = await writeJsonFile(
        path.join(tempDir, "nested", "result.json"),
        { status: "passed", count: 2 },
      );
      const content = await readFile(filePath, "utf8");

      expect(filePath).toBe(path.resolve(filePath));
      expect(JSON.parse(content)).toEqual({ status: "passed", count: 2 });
      expect(content.endsWith("\n")).toBe(true);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  test("rejects values that cannot be serialized as JSON", async () => {
    await expect(writeJsonFile("ignored.json", undefined)).rejects.toThrow(
      "JSON data must be serializable",
    );
  });

  test("creates safe filenames and falls back for empty labels", () => {
    expect(createSafeFileName("Checkout: Order Complete!")).toBe(
      "checkout-order-complete",
    );
    expect(createSafeFileName("///")).toBe("artifact");
  });
});
