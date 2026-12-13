import { Controller, Get, Query } from "@nestjs/common";
import type { TechGroupView } from "@ms-realestate/contracts";

import { TechService } from "./tech.service";

@Controller("tech-stack")
export class TechController {
  constructor(private readonly tech: TechService) {}

  /** The home page's stack section, already resolved to one locale. */
  @Get()
  async list(
    @Query("locale") locale?: string,
  ): Promise<{ locale: string; groups: readonly TechGroupView[] }> {
    const resolved = locale === "ar" ? "ar" : "en";
    const groups = await this.tech.list(resolved);
    return { locale: resolved, groups };
  }
}
