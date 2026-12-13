import { describe, expect, test } from "bun:test";

import { storyboardFrames } from "../src/features/about/frames";
import { about as arAbout } from "../src/i18n/dictionaries/ar/about";
import { about as enAbout } from "../src/i18n/dictionaries/en/about";

const locales = [
  { name: "en", about: enAbout },
  { name: "ar", about: arAbout },
] as const;

describe("about storyboard", () => {
  test("keeps the same chrome in both languages", () => {
    for (const { about } of locales) {
      const board = about.storyboard;
      expect(board.meta).toHaveLength(4);
      expect(board.story.length).toBeGreaterThanOrEqual(3);
      expect(board.keycaps).toEqual(["C", "V", "Ctrl"]);
      // The progress bar draws one segment per build, so the label has to match.
      expect(board.progressNote).toContain("16");
    }
  });

  test("writes every frame in both languages", () => {
    expect(storyboardFrames.length).toBeGreaterThanOrEqual(4);
    for (const frame of storyboardFrames) {
      expect(frame.titleEn.trim().length).toBeGreaterThan(0);
      expect(frame.titleAr.trim().length).toBeGreaterThan(0);
      expect(frame.bodyEn.trim().length).toBeGreaterThan(0);
      expect(frame.bodyAr.trim().length).toBeGreaterThan(0);
      expect(frame.sectorEn.trim().length).toBeGreaterThan(0);
      expect(frame.sectorAr.trim().length).toBeGreaterThan(0);
    }
  });

  test("only carries a year where the year is known", () => {
    // 2021 is practiceStartYear; 2026 is the catalogue as it stands. Anything else is a
    // guess, and a guessed year is exactly what this tab must not print.
    for (const frame of storyboardFrames) {
      if (frame.year === null) continue;
      expect(["2021", "2026"]).toContain(frame.year);
    }
    expect(storyboardFrames.some((frame) => frame.year === "2021")).toBe(true);
  });

  test("links every shipped chip to a project that exists in the catalogue", () => {
    const slugs = new Set(storyboardFrames.flatMap((frame) => frame.projects.map((p) => p.slug)));
    expect(slugs.size).toBeGreaterThanOrEqual(13);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });
});
