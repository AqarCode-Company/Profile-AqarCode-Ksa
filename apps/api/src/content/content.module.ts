import { Module } from "@nestjs/common";

import { AdminModule } from "../admin/admin.module";
import { PrismaModule } from "../prisma/prisma.module";
import {
  AdminPlansController,
  AdminServicesController,
  PlansController,
  ServicesController,
} from "./content.controller";
import { ContentService } from "./content.service";
import { PlansService } from "./plans.service";

@Module({
  imports: [PrismaModule, AdminModule],
  controllers: [ServicesController, PlansController, AdminServicesController, AdminPlansController],
  providers: [ContentService, PlansService],
})
export class ContentModule {}
