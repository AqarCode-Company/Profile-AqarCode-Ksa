import { Controller, Get, Query } from "@nestjs/common";
import type { PublicProject } from "@ms-realestate/contracts";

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
}
