import { Controller, Get, Query } from "@nestjs/common";
import type { StoryChapterView } from "@ms-realestate/contracts";

import { StoryService } from "./story.service";

@Controller("story-chapters")
export class StoryController {
  constructor(private readonly story: StoryService) {}

  /** The About tab's storyboard, published chapters only, already resolved to one locale. */
  @Get()
  async list(
    @Query("locale") locale?: string,
  ): Promise<{ locale: string; chapters: readonly StoryChapterView[] }> {
    const resolved = locale === "ar" ? "ar" : "en";
    const chapters = await this.story.list(resolved);
    return { locale: resolved, chapters };
  }
}
