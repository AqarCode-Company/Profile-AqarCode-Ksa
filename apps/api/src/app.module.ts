import { Module } from "@nestjs/common";

import { AppController } from "./app.controller";
import { AdminModule } from "./admin/admin.module";
import { ContactModule } from "./contact/contact.module";
import { HealthController } from "./health/health.controller";
import { ReadinessService } from "./health/readiness.service";
import { PrismaModule } from "./prisma/prisma.module";
import { ProjectsModule } from "./projects/projects.module";
import { StoryModule } from "./story/story.module";
import { TechModule } from "./tech/tech.module";

@Module({
  imports: [PrismaModule, ProjectsModule, ContactModule, AdminModule, TechModule, StoryModule],
  controllers: [AppController, HealthController],
  providers: [ReadinessService],
})
export class AppModule {}
