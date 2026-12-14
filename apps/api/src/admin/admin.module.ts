import { Module } from "@nestjs/common";

import { AdminController } from "./admin.controller";
import { AdminResourcesController } from "./admin-resources.controller";
import { AuthService } from "./auth.service";
import { StoryChaptersService } from "./story-chapters.service";

@Module({
  controllers: [AdminController, AdminResourcesController],
  providers: [AuthService, StoryChaptersService],
  exports: [AuthService],
})
export class AdminModule {}
