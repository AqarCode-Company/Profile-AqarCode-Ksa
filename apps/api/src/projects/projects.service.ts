import { Injectable } from "@nestjs/common";
import type { Prisma, Project as ProjectRow } from "@prisma/client";
import {
  pageMeta,
  resolveStoredProjectCategory,
  type PageMeta,
  type ProjectCategorySlug,
  type PublicProject,
  type PublicProjectDetail,
} from "@ms-realestate/contracts";

import type { PageQuery } from "../pagination/page-query";
import { PrismaService } from "../prisma/prisma.service";

/** The columns the public card is built from; nothing else leaves the database. */
const publicSelect = {
  slug: true,
  titleEn: true,
  titleAr: true,
  summaryEn: true,
  summaryAr: true,
  descriptionEn: true,
  descriptionAr: true,
  category: true,
  stack: true,
  coverImage: true,
  demoUrl: true,
  featured: true,
  version: true,
  secondaryImage: true,
} as const satisfies Prisma.ProjectSelect;

type PublicRow = Pick<ProjectRow, keyof typeof publicSelect>;

/** Every stored value a category slug still resolves from, so old rows keep filtering. */
const storedCategories: Record<ProjectCategorySlug, ProjectRow["category"][]> = {
  hotels: ["HOTELS", "HOSPITALITY"],
  travel: ["TRAVEL"],
  "real-estate": ["REAL_ESTATE"],
  services: ["SERVICES"],
  accessories: ["ACCESSORIES", "MARKETPLACES"],
};

/** Filters a caller may combine with paging. */
export interface ProjectFilters {
  readonly category?: ProjectCategorySlug | undefined;
  readonly featured?: boolean | undefined;
}

/** Display order is explicit; slug breaks ties so the list is stable between requests. */
const order = [{ sortOrder: "asc" }, { slug: "asc" }] as const;

function toPublicProject(row: PublicRow, locale: string): PublicProject {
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

  /**
   * One page of published projects. `skip`/`take` come from the parsed query, the count is
   * taken in the same round trip so the caller gets `totalPages` without a second call.
   */
  async listPage(
    locale: string | undefined,
    query: PageQuery,
    filters: ProjectFilters = {},
  ): Promise<{ projects: readonly PublicProject[]; meta: PageMeta }> {
    const resolved = locale === "ar" ? "ar" : "en";

    const where: Prisma.ProjectWhereInput = { status: "PUBLISHED" };
    if (filters.featured !== undefined) where.featured = filters.featured;
    if (filters.category) where.category = { in: storedCategories[filters.category] };

    const orderBy: Prisma.ProjectOrderByWithRelationInput[] = [
      { [query.sort.field]: query.sort.direction } as Prisma.ProjectOrderByWithRelationInput,
      { slug: "asc" },
    ];

    const [rows, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        orderBy,
        skip: query.skip,
        take: query.take,
        select: publicSelect,
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      projects: rows.map((row) => toPublicProject(row, resolved)),
      meta: pageMeta(query.page, query.pageSize, total),
    };
  }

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
