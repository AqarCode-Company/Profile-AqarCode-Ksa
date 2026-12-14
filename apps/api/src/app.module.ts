import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";

import { AppController } from "./app.controller";
import { AdminModule } from "./admin/admin.module";
import { ContactModule } from "./contact/contact.module";
import { ContentModule } from "./content/content.module";
import { HealthController } from "./health/health.controller";
import { ReadinessService } from "./health/readiness.service";
import { PrismaModule } from "./prisma/prisma.module";
import { RateLimitGuard } from "./rate-limit/rate-limit.guard";
import { RateLimitService } from "./rate-limit/rate-limit.service";
import { ProjectsModule } from "./projects/projects.module";
import { StoryModule } from "./story/story.module";
import { TechModule } from "./tech/tech.module";

@Module({
  imports: [
    PrismaModule,
    ProjectsModule,
    ContactModule,
    AdminModule,
    TechModule,
    StoryModule,
    ContentModule,
  ],
  controllers: [AppController, HealthController],
  providers: [
    ReadinessService,
    RateLimitService,
    // Global, but inert unless a route asks for it with @RateLimit.
    { provide: APP_GUARD, useClass: RateLimitGuard },
  ],
})
export class AppModule {}
