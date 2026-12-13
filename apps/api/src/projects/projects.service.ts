import { Injectable } from "@nestjs/common";
import type { Project as ProjectRow, ProjectCategory } from "@prisma/client";
import type { ProjectCategorySlug, PublicProject } from "@ms-realestate/contracts";

import { PrismaService } from "../prisma/prisma.service";

/** The site's own category slugs, so the API speaks the same vocabulary as the UI. */
const categorySlug: Record<ProjectCategory, ProjectCategorySlug> = {
  HOSPITALITY: "hospitality",
  MARKETPLACES: "marketplaces",
  SERVICES: "services",
};

/** Display order is explicit; slug breaks ties so the list is stable between requests. */
const order = [{ sortOrder: "asc" }, { slug: "asc" }] as const;

function toPublicProject(row: ProjectRow, locale: string): PublicProject {
  return {
    slug: row.slug,
    title: locale === "ar" ? row.titleAr : row.titleEn,
    summary: locale === "ar" ? row.summaryAr : row.summaryEn,
    description: locale === "ar" ? row.descriptionAr : row.descriptionEn,
    category: categorySlug[row.category],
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
    const rows = await this.prisma.project.findMany({ orderBy: [...order] });
    return rows.map((row) => toPublicProject(row, resolved));
  }
}
