import type { ProjectCategory } from "@prisma/client";

/** One project row the seed wants in the database, before it exists there. */
export type SeedProject = {
  slug: string;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: ProjectCategory;
  stack: string[];
  coverImage: string;
  demoUrl: string;
  featured: boolean;
  sortOrder: number;
  status: "PUBLISHED";
};

export type SeedPlan = {
  create: SeedProject[];
  skipped: string[];
};

/**
 * Decide what the seed may insert.
 *
 * The seed only ever creates rows. A project that already exists is left alone,
 * because once the dashboard is live those columns belong to whoever edits them
 * there, and a deploy-time reseed must not put the shipped copy back over their
 * work.
 */
export function planSeed(rows: readonly SeedProject[], existingSlugs: Iterable<string>): SeedPlan {
  const existing = new Set(existingSlugs);
  const plan: SeedPlan = { create: [], skipped: [] };

  for (const row of rows) {
    if (existing.has(row.slug)) {
      plan.skipped.push(row.slug);
      continue;
    }
    plan.create.push(row);
  }

  return plan;
}
