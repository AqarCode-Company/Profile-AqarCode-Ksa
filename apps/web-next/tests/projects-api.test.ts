import { describe, expect, test } from "bun:test";
import type { Project } from "@prisma/client";

import { categorySlug, resolveLocale, toPublicProject } from "../src/lib/projects-api";

const row: Project = {
  id: "p1",
  slug: "duset-hotels",
  titleEn: "Duset Hotels",
  titleAr: "دوسِت للفنادق",
  summaryEn: "Vue storefront for Saudi hotel bookings.",
  summaryAr: "واجهة Vue لحجز فنادق في السعودية.",
  descriptionEn: "Long English description.",
  descriptionAr: "وصف عربي طويل.",
  category: "HOSPITALITY",
  stack: ["Vue"],
  coverImage: "/images/duset-hotels.webp",
  demoUrl: "https://duset-hotels.vercel.app/",
  repoUrl: null,
  featured: true,
  sortOrder: 1,
  status: "PUBLISHED",
  createdAt: new Date("2026-12-13T00:00:00Z"),
  updatedAt: new Date("2026-12-13T00:00:00Z"),
};

describe("resolveLocale", () => {
  test("keeps a supported locale", () => {
    expect(resolveLocale("ar")).toBe("ar");
  });

  test("falls back to English for anything else", () => {
    expect(resolveLocale("fr")).toBe("en");
    expect(resolveLocale(null)).toBe("en");
  });
});

describe("toPublicProject", () => {
  test("returns English copy for en", () => {
    const project = toPublicProject(row, "en");
    expect(project.title).toBe("Duset Hotels");
    expect(project.category).toBe("hospitality");
  });

  test("returns Arabic copy for ar", () => {
    const project = toPublicProject(row, "ar");
    expect(project.title).toBe("دوسِت للفنادق");
  });

  test("never leaks database-only fields", () => {
    const project = toPublicProject(row, "en") as unknown as Record<string, unknown>;
    expect(project["id"]).toBeUndefined();
    expect(project["status"]).toBeUndefined();
  });

  test("covers every category with a site slug", () => {
    expect(Object.values(categorySlug).sort()).toEqual(["hospitality", "marketplaces", "services"]);
  });
});
