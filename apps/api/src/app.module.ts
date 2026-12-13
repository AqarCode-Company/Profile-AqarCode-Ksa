import { Module } from "@nestjs/common";

import { AdminModule } from "./admin/admin.module";
import { ContactModule } from "./contact/contact.module";
import { HealthController } from "./health/health.controller";
import { PrismaModule } from "./prisma/prisma.module";
import { ProjectsModule } from "./projects/projects.module";

@Module({
  imports: [PrismaModule, ProjectsModule, ContactModule, AdminModule],
  controllers: [HealthController],
})
export class AppModule {}
