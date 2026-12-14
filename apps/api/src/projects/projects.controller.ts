import { Controller, Get, Param, Query, Res } from "@nestjs/common";
import {
  projectCategorySlugs,
  type PageMeta,
  type ProjectCategorySlug,
  type PublicProject,
  type PublicProjectDetail,
} from "@ms-realestate/contracts";
import type { Response } from "express";

import { parsePageQuery } from "../pagination/page-query";
import { ProjectsService } from "./projects.service";

/** The only columns a caller may order by; anything else is a 400. */
const projectSorts = ["sortOrder", "slug", "titleEn", "titleAr", "createdAt", "updatedAt"] as const;

type ListQuery = {
  locale?: string;
  page?: string;
  pageSize?: string;
  sort?: string;
  order?: string;
  category?: string;
  featured?: string;
};

function isCategory(value: string): value is ProjectCategorySlug {
  return (projectCategorySlugs as readonly string[]).includes(value);
}

@Controller("projects")
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  /** One page of published projects, bounded by `pageSize` and an allow-listed `sort`. */
  @Get()
  async list(
    @Query() query: ListQuery,
    @Res({ passthrough: true }) res: Response,
  ): Promise<
    | ({ locale: string; count: number; projects: readonly PublicProject[] } & PageMeta)
    | { ok: false; error: string }
  > {
    const parsed = parsePageQuery(query, projectSorts, { field: "sortOrder", direction: "asc" });
    if (!parsed.ok) {
      res.status(400);
      return { ok: false, error: parsed.error };
    }

    const category = query.category?.trim();
    if (category !== undefined && category !== "" && !isCategory(category)) {
      res.status(400);
      return { ok: false, error: "category_invalid" };
    }

    const featured = query.featured === undefined ? undefined : query.featured === "true";
    const resolved = query.locale === "ar" ? "ar" : "en";
    const { projects, meta } = await this.projects.listPage(resolved, parsed.value, {
      category: category === undefined || category === "" ? undefined : category,
      featured,
    });

    return { locale: resolved, count: projects.length, projects, ...meta };
  }

  /** The detail page's read: the card plus components and related entries, one locale. */
  @Get(":slug")
  async one(
    @Param("slug") slug: string,
    @Query("locale") locale: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ locale: string; project: PublicProjectDetail } | { ok: false; error: "not_found" }> {
    const resolved = locale === "ar" ? "ar" : "en";
    const project = await this.projects.detail(slug, resolved);
    if (!project) {
      res.status(404);
      return { ok: false, error: "not_found" };
    }
    return { locale: resolved, project };
  }
}
