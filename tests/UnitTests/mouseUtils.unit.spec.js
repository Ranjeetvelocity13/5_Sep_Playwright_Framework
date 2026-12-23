import { test, expect } from "@playwright/test";
import {
  clickAtPosition,
  dragMouse,
  moveMouseTo,
  scrollMouse,
} from "../../utils/mouse/mouseUtils.js";

test.describe("Unit: mouseUtils @unit", () => {
  test("delegates coordinate clicks and scrolls to the Playwright mouse", async () => {
    const calls = [];
    const page = {
      mouse: {
        async click(...args) {
          calls.push(["click", ...args]);
        },
        async wheel(...args) {
          calls.push(["wheel", ...args]);
        },
      },
    };

    await clickAtPosition(page, 25, 40, { button: "right" });
    await scrollMouse(page, 0, 300);

    expect(calls).toEqual([
      ["click", 25, 40, { button: "right" }],
      ["wheel", 0, 300],
    ]);
  });

  test("moves the mouse using the requested number of steps", async () => {
    const calls = [];
    const page = {
      mouse: {
        async move(...args) {
          calls.push(args);
        },
      },
    };

    await moveMouseTo(page, 10, 20, 4);

    expect(calls).toEqual([[10, 20, { steps: 4 }]]);
  });

  test("releases the mouse after a drag even when movement fails", async () => {
    const calls = [];
    const page = {
      mouse: {
        async move(...args) {
          calls.push(["move", ...args]);
          if (args[0] === 30) throw new Error("drag failed");
        },
        async down() {
          calls.push(["down"]);
        },
        async up() {
          calls.push(["up"]);
        },
      },
    };

    await expect(
      dragMouse(page, { x: 10, y: 20 }, { x: 30, y: 40 }),
    ).rejects.toThrow("drag failed");
    expect(calls.map(([action]) => action)).toEqual([
      "move",
      "down",
      "move",
      "up",
    ]);
  });

  test("rejects invalid coordinates and step counts", async () => {
    const page = { mouse: { move: async () => {} } };

    await expect(moveMouseTo(page, Number.NaN, 10)).rejects.toThrow(
      "finite numbers",
    );
    await expect(moveMouseTo(page, 10, 20, 0)).rejects.toThrow(
      "positive integer",
    );
  });
});
