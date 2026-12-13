import { describe, expect, test } from "bun:test";

import { practiceStartYear, yearsOfPractice } from "../src/app/config/studio";
import { hero as en } from "../src/i18n/dictionaries/en/hero";
import { hero as ar } from "../src/i18n/dictionaries/ar/hero";

describe("hero figures", () => {
  test("counts years from the studio start year and moves on by itself", () => {
    expect(practiceStartYear).toBe(2021);
    expect(yearsOfPractice(new Date("2026-06-01T00:00:00Z"))).toBe(5);
    expect(yearsOfPractice(new Date("2027-01-02T00:00:00Z"))).toBe(6);
    expect(yearsOfPractice(new Date("2030-12-31T00:00:00Z"))).toBe(9);
  });

  test("never counts backwards before the start year", () => {
    expect(yearsOfPractice(new Date("2019-05-05T00:00:00Z"))).toBe(0);
  });

  test("leaves the counts to the catalogue in both languages", () => {
    for (const hero of [en, ar]) {
      expect(hero.bottom).toContain("{count}");
      expect(hero.bottom).not.toMatch(/\b(six|6)\b|ستة/);
      expect(hero.stats.projects.body).toContain("{categories}");
    }
  });
});
