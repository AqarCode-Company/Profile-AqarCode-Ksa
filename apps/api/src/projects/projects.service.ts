import { Injectable } from "@nestjs/common";
import type { Project as ProjectRow } from "@prisma/client";
import {
  resolveStoredProjectCategory,
  type PublicProject,
  type PublicProjectDetail,
} from "@ms-realestate/contracts";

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
    version: row.version,
    secondaryImage: row.secondaryImage,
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

  /**
   * One published project with what it is made of and what it pairs with. Drafts are
   * invisible here, and a related entry that is still a draft is left out rather than
   * leaking a page the site does not serve.
   */
  async detail(slug: string, locale: string | undefined): Promise<PublicProjectDetail | null> {
    const resolved = locale === "ar" ? "ar" : "en";
    const row = await this.prisma.project.findFirst({
      where: { slug, status: "PUBLISHED" },
      include: {
        components: { orderBy: { sortOrder: "asc" } },
        relationsOut: { include: { target: true }, orderBy: { sortOrder: "asc" } },
      },
    });
    if (!row) return null;

    return {
      ...toPublicProject(row, resolved),
      components: row.components.map((component) => ({
        name: resolved === "ar" ? component.nameAr : component.nameEn,
        description: resolved === "ar" ? component.descriptionAr : component.descriptionEn,
        tech: component.tech,
      })),
      related: row.relationsOut
        .filter((relation) => relation.target.status === "PUBLISHED")
        .map((relation) => ({
          slug: relation.target.slug,
          title: resolved === "ar" ? relation.target.titleAr : relation.target.titleEn,
          summary: resolved === "ar" ? relation.target.summaryAr : relation.target.summaryEn,
          coverImage: relation.target.coverImage,
          secondaryImage: relation.target.secondaryImage,
          version: relation.target.version,
          label: resolved === "ar" ? relation.labelAr : relation.labelEn,
        })),
    };
  }
}
