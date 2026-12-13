import { Controller, Get, Param, Query, Res } from "@nestjs/common";
import type { PublicProject, PublicProjectDetail } from "@ms-realestate/contracts";
import type { Response } from "express";

import { ProjectsService } from "./projects.service";

@Controller("projects")
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  async list(
    @Query("locale") locale?: string,
  ): Promise<{ locale: string; count: number; projects: readonly PublicProject[] }> {
    const resolved = locale === "ar" ? "ar" : "en";
    const projects = await this.projects.list(resolved);
    return { locale: resolved, count: projects.length, projects };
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
