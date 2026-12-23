import { test, expect } from "@playwright/test";
import {
  insertText,
  pressKey,
  typeText,
  withKeyHeld,
} from "../../utils/keyboard/keyboardUtils.js";

test.describe("Unit: keyboardUtils @unit", () => {
  test("presses keys, types text, and inserts text through Playwright", async () => {
    const calls = [];
    const page = {
      keyboard: {
        async press(...args) {
          calls.push(["press", ...args]);
        },
        async type(...args) {
          calls.push(["type", ...args]);
        },
        async insertText(...args) {
          calls.push(["insertText", ...args]);
        },
      },
    };

    await pressKey(page, "Control+A");
    await typeText(page, "hello", { delay: 5 });
    await insertText(page, " world");

    expect(calls).toEqual([
      ["press", "Control+A"],
      ["type", "hello", { delay: 5 }],
      ["insertText", " world"],
    ]);
  });

  test("releases a held key after the action succeeds or fails", async () => {
    const calls = [];
    const page = {
      keyboard: {
        async down(key) {
          calls.push(["down", key]);
        },
        async up(key) {
          calls.push(["up", key]);
        },
      },
    };

    await expect(withKeyHeld(page, "Shift", async () => "done")).resolves.toBe(
      "done",
    );
    await expect(
      withKeyHeld(page, "Control", async () => {
        throw new Error("action failed");
      }),
    ).rejects.toThrow("action failed");

    expect(calls).toEqual([
      ["down", "Shift"],
      ["up", "Shift"],
      ["down", "Control"],
      ["up", "Control"],
    ]);
  });

  test("rejects a non-function key-held action before pressing the key", async () => {
    const page = {
      keyboard: {
        async down() {
          throw new Error("key should not be pressed");
        },
      },
    };

    await expect(withKeyHeld(page, "Shift", null)).rejects.toThrow(
      "must be a function",
    );
  });
});
