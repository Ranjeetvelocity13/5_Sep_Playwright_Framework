function validateCoordinates(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new TypeError("Mouse coordinates must be finite numbers.");
  }
}

function validateSteps(steps) {
  if (!Number.isInteger(steps) || steps < 1) {
    throw new RangeError("Mouse movement steps must be a positive integer.");
  }
}

/** Click at a viewport position; useful for canvas and other non-DOM controls. */
export async function clickAtPosition(page, x, y, options = {}) {
  validateCoordinates(x, y);
  await page.mouse.click(x, y, options);
}

/** Move the mouse to a viewport position. */
export async function moveMouseTo(page, x, y, steps = 1) {
  validateCoordinates(x, y);
  validateSteps(steps);
  await page.mouse.move(x, y, { steps });
}

/**
 * Drag between viewport positions and release the mouse even if movement fails.
 * @param {import("@playwright/test").Page} page
 * @param {{x: number, y: number}} from
 * @param {{x: number, y: number}} to
 * @param {{steps?: number}} [options]
 */
export async function dragMouse(page, from, to, { steps = 10 } = {}) {
  validateCoordinates(from?.x, from?.y);
  validateCoordinates(to?.x, to?.y);
  validateSteps(steps);

  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  try {
    await page.mouse.move(to.x, to.y, { steps });
  } finally {
    await page.mouse.up();
  }
}

/** Scroll the page using mouse-wheel deltas. */
export async function scrollMouse(page, deltaX = 0, deltaY = 0) {
  validateCoordinates(deltaX, deltaY);
  await page.mouse.wheel(deltaX, deltaY);
}

export default {
  clickAtPosition,
  moveMouseTo,
  dragMouse,
  scrollMouse,
};
