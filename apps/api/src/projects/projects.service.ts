import { Injectable } from "@nestjs/common";
import type { Project as ProjectRow } from "@prisma/client";
import { resolveStoredProjectCategory, type PublicProject } from "@ms-realestate/contracts";

import { PrismaService } from "../prisma/prisma.service";

/** Display order is explicit; slug breaks ties so the list is stable between requests. */
const order = [{ sortOrder: "asc" }, { slug: "asc" }] as const;

function toPublicProject(row: ProjectRow, locale: string): PublicProject {
  return {
    slug: row.slug,
    title: locale === "ar" ? row.titleAr : row.titleEn,
    summary: locale === "ar" ? row.summaryAr : row.summaryEn,
    description: locale === "ar" ? row.descriptionAr : row.descriptionEn,
    category: resolveStoredProjectCategory(row.category, row.slug),
    stack: row.stack,
    coverImage: row.coverImage,
    demoUrl: row.demoUrl,
    featured: row.featured,
  };
}

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Unknown or missing locales fall back to English rather than erroring. */
  async list(locale: string | undefined): Promise<readonly PublicProject[]> {
    const resolved = locale === "ar" ? "ar" : "en";
    const rows = await this.prisma.project.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [...order],
    });
    return rows.map((row) => toPublicProject(row, resolved));
  }
}
