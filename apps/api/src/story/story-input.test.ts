import { describe, expect, test } from "bun:test";

import { parseStoryChapter, parseStoryChapterPatch } from "./story-input";

const chapter = {
  slug: "Hospitality ",
  year: "2021",
  sectorAr: "الضيافة",
  sectorEn: "Hospitality",
  titleAr: "غرف وأسعار",
  titleEn: "Rooms and rates",
  bodyAr: "نص عربي.",
  bodyEn: "English body.",
  projects: "duset-hotels\nstayro, dahab-hostel",
  stack: ["Vue", "NestJS", "Vue"],
  sortOrder: "2",
  published: true,
};

describe("story chapter input", () => {
  test("accepts a chapter and normalizes the slug, the lists and the order", () => {
    const parsed = parseStoryChapter(chapter);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.slug).toBe("hospitality");
    expect(parsed.value.projects).toEqual(["duset-hotels", "stayro", "dahab-hostel"]);
    expect(parsed.value.stack).toEqual(["Vue", "NestJS"]);
    expect(parsed.value.sortOrder).toBe(2);
    expect(parsed.value.year).toBe("2021");
  });

  test("keeps an unknown year empty instead of inventing one", () => {
    const parsed = parseStoryChapter({ ...chapter, year: "" });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.year).toBeNull();
  });

  test("rejects a year that is not a year, a bad slug and empty copy", () => {
    expect(parseStoryChapter({ ...chapter, year: "summer" })).toEqual({
      ok: false,
      error: "year_invalid",
    });
    expect(parseStoryChapter({ ...chapter, slug: "Not A Slug" })).toEqual({
      ok: false,
      error: "slug_invalid",
    });
    expect(parseStoryChapter({ ...chapter, titleEn: "  " })).toEqual({
      ok: false,
      error: "text_required",
    });
    expect(parseStoryChapter({ ...chapter, projects: ["Not A Slug"] })).toEqual({
      ok: false,
      error: "projects_invalid",
    });
  });

  test("patches only what it is given, and can clear the year", () => {
    const parsed = parseStoryChapterPatch({ year: "", published: false });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value).toEqual({ year: null, published: false });
  });
});
