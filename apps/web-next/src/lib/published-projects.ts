import { cache } from "react";

import type { Project } from "@/features/projects/types";
import type { Locale } from "@/i18n/locales";

import { prisma } from "./prisma";
import { publishedProjectsOrder, toPublicProject } from "./projects-api";

export async function listPublishedProjects(locale: Locale): Promise<readonly Project[]> {
  const rows = await prisma.project.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [...publishedProjectsOrder],
  });

  return rows.map((row, index) => {
    const { slug, title, summary, category, stack, coverImage, demoUrl, featured } =
      toPublicProject(row, locale);
    return {
      slug,
      title,
      summary,
      category,
      stack,
      coverImage,
      demoUrl,
      featured,
      ref: `CASE–${String(index + 1).padStart(2, "0")}`,
    };
  });
}

// Metadata and the page share the same lookup within a request.
export const findPublishedProject = cache(async (locale: Locale, slug: string) => {
  const row = await prisma.project.findUnique({ where: { slug, status: "PUBLISHED" } });
  return row ? toPublicProject(row, locale) : null;
});
