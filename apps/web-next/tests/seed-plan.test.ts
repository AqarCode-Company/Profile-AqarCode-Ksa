import { describe, expect, test } from "bun:test";

import { planSeed, type SeedProject } from "../../api/prisma/seed-plan";

function row(slug: string, titleEn: string, sortOrder: number): SeedProject {
  return {
    slug,
    titleEn,
    titleAr: titleEn,
    summaryEn: "summary",
    summaryAr: "summary",
    descriptionEn: "description",
    descriptionAr: "description",
    category: "HOTELS",
    stack: ["Vue"],
    coverImage: "/images/placeholder.webp",
    demoUrl: "https://example.test/",
    featured: false,
    sortOrder,
    status: "PUBLISHED",
  };
}

const rows = [row("duset-hotels", "Duset Hotels", 1), row("stayro", "Stayro", 2)];

describe("planSeed", () => {
  test("creates every row on an empty database", () => {
    const plan = planSeed(rows, []);
    expect(plan.create.map((r) => r.slug)).toEqual(["duset-hotels", "stayro"]);
    expect(plan.skipped).toEqual([]);
  });

  test("never rewrites a project that already exists", () => {
    const plan = planSeed(rows, ["duset-hotels"]);
    expect(plan.create.map((r) => r.slug)).toEqual(["stayro"]);
    expect(plan.skipped).toEqual(["duset-hotels"]);
  });

  test("a rerun after a full seed inserts nothing, so an edited row survives", () => {
    const first = planSeed(rows, []);
    expect(first.create).toHaveLength(2);

    // The admin has since renamed duset-hotels in the dashboard.
    const edited = "Duset Hotels and Residences";
    const stored = [{ slug: "duset-hotels", titleEn: edited }, { slug: "stayro" }];

    const second = planSeed(
      rows,
      stored.map((r) => r.slug),
    );
    expect(second.create).toEqual([]);
    expect(second.skipped).toEqual(["duset-hotels", "stayro"]);
    // The seed still carries the shipped title; it simply never sends it.
    expect(rows[0]?.titleEn).toBe("Duset Hotels");
    expect(stored[0]?.titleEn).toBe(edited);
  });
});
