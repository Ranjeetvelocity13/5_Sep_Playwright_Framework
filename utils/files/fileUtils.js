import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

/** Create a directory (including missing parent directories) and return its absolute path. */
export async function ensureDirectory(directoryPath) {
  const resolvedPath = path.resolve(directoryPath);
  await mkdir(resolvedPath, { recursive: true });
  return resolvedPath;
}

/**
 * Write JSON to a file, creating its parent directory when needed.
 * @returns {Promise<string>} The absolute path written to.
 */
export async function writeJsonFile(filePath, data) {
  const resolvedPath = path.resolve(filePath);
  const serializedData = JSON.stringify(data, null, 2);

  if (serializedData === undefined) {
    throw new TypeError("JSON data must be serializable.");
  }

  await ensureDirectory(path.dirname(resolvedPath));
  await writeFile(resolvedPath, `${serializedData}\n`, "utf8");
  return resolvedPath;
}

/** Convert a label into a filename-safe, lowercase slug. */
export function createSafeFileName(value, fallback = "artifact") {
  const safeName = String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return safeName || fallback;
}

export default { ensureDirectory, writeJsonFile, createSafeFileName };
