import { describe, expect, test } from "bun:test";

import { storyboardFromApi } from "../src/features/about/data";

const en = [
  {
    id: "1",
    slug: "first",
    year: "2024",
    sector: "Hotels",
    title: "First build",
    body: "The first one.",
    projects: [{ slug: "duset-hotels", nameEn: "Duset Hotels", nameAr: "دوسِت" }],
    stack: ["Next.js"],
  },
  {
    id: "2",
    slug: "second",
    year: null,
    sector: "Travel",
    title: "Second build",
    body: "The second one.",
    projects: [],
    stack: ["NestJS"],
  },
];

const ar = [
  {
    id: "1",
    slug: "first",
    year: "2024",
    sector: "فنادق",
    title: "أول مشروع",
    body: "الأول.",
    projects: [{ slug: "duset-hotels", nameEn: "Duset Hotels", nameAr: "دوسِت" }],
    stack: ["Next.js"],
  },
];

describe("the storyboard read through the API", () => {
  test("pairs both locales and puts the newest chapter first", () => {
    const frames = storyboardFromApi(en, ar);
    expect(frames?.map((frame) => frame.id)).toEqual(["second", "first"]);
    expect(frames?.[1]).toMatchObject({
      sectorEn: "Hotels",
      sectorAr: "فنادق",
      titleEn: "First build",
      titleAr: "أول مشروع",
    });
  });

  test("keeps the English words when the Arabic answer is missing a chapter", () => {
    const frames = storyboardFromApi(en, []);
    expect(frames?.[0]).toMatchObject({
      sectorAr: "Travel",
      titleAr: "Second build",
      bodyAr: "The second one.",
    });
  });

  test("answers null when there is nothing to render, so the caller falls back", () => {
    expect(storyboardFromApi([], ar)).toBeNull();
  });
});
