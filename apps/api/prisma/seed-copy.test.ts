import { describe, expect, test } from "bun:test";

import { seedCopy as en } from "./seed-copy-en";
import { seedCopy as ar } from "./seed-copy-ar";

const slugs = Object.keys(en) as (keyof typeof en)[];

describe("project seed copy", () => {
  test("every project has copy in both locales", () => {
    expect(slugs.length).toBe(16);
    expect(Object.keys(ar).sort()).toEqual([...slugs].sort());
    for (const slug of slugs) {
      expect(en[slug].title.length).toBeGreaterThan(1);
      expect(ar[slug].title.length).toBeGreaterThan(1);
      expect(en[slug].summary.length).toBeGreaterThan(20);
      expect(ar[slug].summary.length).toBeGreaterThan(20);
    }
  });

  test("every description says something the summary does not", () => {
    // The detail page only renders a description when it differs from the summary, so a
    // description that repeats the summary leaves the page with nothing to show.
    for (const slug of slugs) {
      expect(en[slug].description).not.toBe(en[slug].summary);
      expect(ar[slug].description).not.toBe(ar[slug].summary);
      expect(en[slug].description.length).toBeGreaterThan(en[slug].summary.length);
      expect(ar[slug].description.length).toBeGreaterThan(ar[slug].summary.length);
    }
  });

  test("no description is a bare repository claim", () => {
    for (const slug of slugs) {
      for (const copy of [en[slug], ar[slug]]) {
        expect(copy.description).not.toMatch(/github\.com|https?:\/\//);
      }
    }
  });

  test("Vingo Roll reads as the curtain studio it is, not a furniture marketplace", () => {
    expect(en["vingo-roll"].summary).not.toMatch(/furniture|marketplace/i);
    expect(ar["vingo-roll"].summary).not.toMatch(/أثاث|سوق/);
    expect(en["vingo-roll"].summary).toMatch(/curtain/i);
    expect(ar["vingo-roll"].summary).toMatch(/ستائر/);
  });
});
