import { Module } from "@nestjs/common";

import { AdminController } from "./admin.controller";
import { AdminAuditService } from "./admin-audit.service";
import { AdminResourcesController } from "./admin-resources.controller";
import { AuthService } from "./auth.service";
import { AdminOverviewService } from "./admin-overview.service";
import { StoryChaptersService } from "./story-chapters.service";
import { AdminUsersService } from "./admin-users.service";
import { MessagesService } from "./messages.service";
import { ProjectsService } from "./projects.service";
import { TechGroupsService } from "./tech-groups.service";

@Module({
  controllers: [AdminController, AdminResourcesController],
  providers: [
    AuthService,
    AdminAuditService,
    AdminOverviewService,
    StoryChaptersService,
    TechGroupsService,
    MessagesService,
    AdminUsersService,
    ProjectsService,
  ],
  exports: [AuthService],
})
export class AdminModule {}
