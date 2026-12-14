import { describe, expect, test } from "bun:test";

import type { PrismaService } from "../prisma/prisma.service";
import { ProjectsService } from "./projects.service";

type Call = Record<string, unknown>;

function serviceWith(rows: unknown[], total: number, calls: Call[]): ProjectsService {
  const prisma = {
    project: {
      findMany: async (args: Call) => {
        calls.push(args);
        return rows;
      },
      count: async () => total,
    },
  } as unknown as PrismaService;
  return new ProjectsService(prisma);
}

const ROW = {
  slug: "duset-hotels",
  titleEn: "Duset Hotels",
  titleAr: "دوست هوتيلز",
  summaryEn: "summary",
  summaryAr: "ملخص",
  descriptionEn: "description",
  descriptionAr: "وصف",
  category: "HOTELS",
  stack: ["Next.js"],
  coverImage: "/images/duset.webp",
  demoUrl: "https://example.test",
  featured: true,
  version: "v1",
  secondaryImage: null,
};

const QUERY = {
  page: 2,
  pageSize: 9,
  skip: 9,
  take: 9,
  sort: { field: "sortOrder", direction: "asc" },
} as const;

describe("projects list page", () => {
  test("asks the database for exactly one page, in the requested order", async () => {
    const calls: Call[] = [];
    const service = serviceWith([ROW], 16, calls);

    await service.listPage("en", QUERY);

    const findMany = calls[0] as { skip: number; take: number; orderBy: unknown[]; select: object };
    expect(findMany.skip).toBe(9);
    expect(findMany.take).toBe(9);
    expect(findMany.orderBy[0]).toEqual({ sortOrder: "asc" });
    // A bounded projection: the public columns and nothing else.
    expect(Object.keys(findMany.select).sort()).toEqual(
      [
        "category",
        "coverImage",
        "demoUrl",
        "descriptionAr",
        "descriptionEn",
        "featured",
        "secondaryImage",
        "slug",
        "stack",
        "summaryAr",
        "summaryEn",
        "titleAr",
        "titleEn",
        "version",
      ].sort(),
    );
  });

  test("the total comes from a count of the same filter and becomes totalPages", async () => {
    const service = serviceWith([ROW], 16, []);
    const { projects, meta } = await service.listPage("en", QUERY);

    expect(projects).toHaveLength(1);
    expect(projects[0]?.title).toBe("Duset Hotels");
    expect(meta).toEqual({ page: 2, pageSize: 9, total: 16, totalPages: 2 });
  });

  test("a category filter covers the legacy stored values too", async () => {
    const calls: Call[] = [];
    const service = serviceWith([], 0, calls);

    await service.listPage("ar", QUERY, { category: "hotels", featured: true });

    const where = (calls[0] as { where: { category: { in: string[] }; featured: boolean } }).where;
    expect(where.category.in).toEqual(["HOTELS", "HOSPITALITY"]);
    expect(where.featured).toBe(true);
  });

  test("the locale picks the column, and an unknown locale falls back to English", async () => {
    const arabic = await serviceWith([ROW], 1, []).listPage("ar", QUERY);
    expect(arabic.projects[0]?.title).toBe("دوست هوتيلز");

    const fallback = await serviceWith([ROW], 1, []).listPage("de", QUERY);
    expect(fallback.projects[0]?.title).toBe("Duset Hotels");
  });
});
