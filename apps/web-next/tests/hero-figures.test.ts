import { describe, expect, test } from "bun:test";

import { practiceStartYear, yearsOfPractice } from "../src/app/config/studio";
import { about as enAbout } from "../src/i18n/dictionaries/en/about";
import { about as arAbout } from "../src/i18n/dictionaries/ar/about";
import { experience as enExperience } from "../src/i18n/dictionaries/en/experience";
import { experience as arExperience } from "../src/i18n/dictionaries/ar/experience";
import { hero as en } from "../src/i18n/dictionaries/en/hero";
import { hero as ar } from "../src/i18n/dictionaries/ar/hero";
import { impact as enImpact } from "../src/i18n/dictionaries/en/impact";
import { impact as arImpact } from "../src/i18n/dictionaries/ar/impact";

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

  test("keeps every years figure on the same constant", () => {
    // Hero, impact band, journey and about all read practiceStartYear, so none of them
    // can drift to a written-out number again.
    for (const dict of [enAbout, arAbout, enExperience, arExperience, enImpact, arImpact]) {
      const value = "years" in dict ? dict.years : dict.stats[0]?.value;
      expect(value).toContain("{years}");
    }
  });
});
