/** Press a key or Playwright key combination, such as "Enter" or "Control+A". */
export async function pressKey(page, key) {
  await page.keyboard.press(key);
}

/** Type text through keyboard events, optionally adding a per-character delay. */
export async function typeText(page, text, { delay = 0 } = {}) {
  await page.keyboard.type(text, { delay });
}

/** Insert text directly without generating individual key events. */
export async function insertText(page, text) {
  await page.keyboard.insertText(text);
}

/**
 * Hold a key while an async action runs and always release it afterward.
 * @template T
 * @param {import("@playwright/test").Page} page
 * @param {string} key
 * @param {() => Promise<T>} action
 * @returns {Promise<T>}
 */
export async function withKeyHeld(page, key, action) {
  if (typeof action !== "function") {
    throw new TypeError("The key-held action must be a function.");
  }

  await page.keyboard.down(key);
  try {
    return await action();
  } finally {
    await page.keyboard.up(key);
  }
}

export default { pressKey, typeText, insertText, withKeyHeld };
