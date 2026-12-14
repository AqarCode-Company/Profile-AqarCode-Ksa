import { Module } from "@nestjs/common";

import { AdminController } from "./admin.controller";
import { AdminResourcesController } from "./admin-resources.controller";
import { AuthService } from "./auth.service";
import { StoryChaptersService } from "./story-chapters.service";
import { MessagesService } from "./messages.service";
import { TechGroupsService } from "./tech-groups.service";

@Module({
  controllers: [AdminController, AdminResourcesController],
  providers: [AuthService, StoryChaptersService, TechGroupsService, MessagesService],
  exports: [AuthService],
})
export class AdminModule {}
