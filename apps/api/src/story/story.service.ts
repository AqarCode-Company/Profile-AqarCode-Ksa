import { Injectable } from "@nestjs/common";
import type { StoryChapterView } from "@ms-realestate/contracts";

import { PrismaService } from "../prisma/prisma.service";

/** Explicit order; a tie falls back to the English title so the page is stable. */
const chapterOrder = [{ sortOrder: "asc" }, { titleEn: "asc" }] as const;

@Injectable()
export class StoryService {
  constructor(private readonly prisma: PrismaService) {}

  /** Published chapters only, one locale resolved here, project chips resolved by slug. */
  async list(locale: string | undefined): Promise<readonly StoryChapterView[]> {
    const resolved = locale === "ar" ? "ar" : "en";
    const rows = await this.prisma.storyChapter.findMany({
      where: { published: true },
      orderBy: [...chapterOrder],
    });
    if (!rows.length) return [];

    const slugs = [...new Set(rows.flatMap((row) => row.projects))];
    const projects = slugs.length
      ? await this.prisma.project.findMany({
          where: { slug: { in: slugs } },
          select: { slug: true, titleEn: true, titleAr: true },
        })
      : [];
    const bySlug = new Map(projects.map((project) => [project.slug, project]));

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      year: row.year,
      sector: resolved === "ar" ? row.sectorAr : row.sectorEn,
      title: resolved === "ar" ? row.titleAr : row.titleEn,
      body: resolved === "ar" ? row.bodyAr : row.bodyEn,
      projects: row.projects.flatMap((slug) => {
        const project = bySlug.get(slug);
        return project
          ? [{ slug: project.slug, nameEn: project.titleEn, nameAr: project.titleAr }]
          : [];
      }),
      stack: row.stack,
    }));
  }
}
