import { Module } from "@nestjs/common";

import { AdminModule } from "../admin/admin.module";
import { PrismaModule } from "../prisma/prisma.module";
import { AdminServicesController, ServicesController } from "./content.controller";
import { ContentService } from "./content.service";

@Module({
  imports: [PrismaModule, AdminModule],
  controllers: [ServicesController, AdminServicesController],
  providers: [ContentService],
})
export class ContentModule {}
