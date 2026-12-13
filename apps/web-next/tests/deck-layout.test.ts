import { describe, expect, test } from "bun:test";

import {
  NAV_GAP,
  STICKY_STEP,
  fitsViewport,
  pinnedTop,
} from "../src/features/projects/deck-layout";

describe("pinned card layout", () => {
  test("sits clear of the measured header, stepping down per card", () => {
    expect(pinnedTop(88, 0)).toBe(88 + NAV_GAP);
    expect(pinnedTop(88, 2)).toBe(88 + NAV_GAP + 2 * STICKY_STEP);
    expect(pinnedTop(72.4, 0)).toBe(Math.round(72.4 + NAV_GAP));
  });

  test("only pins a card that fits between the header and the banner", () => {
    const top = pinnedTop(88, 0);
    // 496px card in a 950px viewport with no banner: fits.
    expect(fitsViewport(496, top, 0, 950)).toBe(true);
    // The same card with a 190px banner: still fits.
    expect(fitsViewport(496, top, 190, 950)).toBe(true);
    // A short viewport with the banner up: no room, so it must not pin.
    expect(fitsViewport(496, top, 190, 700)).toBe(false);
    // Taller cards stop pinning before their own details box would be cut off.
    expect(fitsViewport(800, top, 0, 900)).toBe(false);
  });

  test("keeps a margin at the bottom even without a banner", () => {
    const top = pinnedTop(88, 0);
    // 900 - top - 16 = 784 is the tallest card that still fits.
    expect(fitsViewport(784, top, 0, 900)).toBe(true);
    expect(fitsViewport(785, top, 0, 900)).toBe(false);
  });
});
