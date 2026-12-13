import { describe, expect, test } from "bun:test";

import { BANNER_GAP, bannerRoom } from "../src/features/consent/banner-room";

describe("banner room", () => {
  test("reserves nothing when there is no banner", () => {
    expect(bannerRoom(900, null)).toBe(0);
  });

  test("reserves the banner's height plus a gap", () => {
    // Banner top at 760 in a 900px viewport occupies 140px, plus the gap.
    expect(bannerRoom(900, 760)).toBe(140 + BANNER_GAP);
  });

  test("never reserves more than 40% of the viewport", () => {
    expect(bannerRoom(800, 100)).toBe(320);
    expect(bannerRoom(400, -50)).toBe(160);
  });

  test("ignores a banner that sits below the fold", () => {
    expect(bannerRoom(900, 1200)).toBe(BANNER_GAP);
  });
});
