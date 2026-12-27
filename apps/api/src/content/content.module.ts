import { Module } from "@nestjs/common";

import { AdminModule } from "../admin/admin.module";
import { PrismaModule } from "../prisma/prisma.module";
import {
  AdminContactDetailsController,
  AdminPlansController,
  AdminServicesController,
  ContactDetailsController,
  PlansController,
  ServicesController,
} from "./content.controller";
import { ContentService } from "./content.service";
import { PlansService } from "./plans.service";
import { ContactDetailsService } from "./contact-details.service";
import {
  AdminContentPreviewController,
  ContentPreviewSessionsController,
} from "./content-preview.controller";
import { ContentPreviewService } from "./content-preview.service";

@Module({
  imports: [PrismaModule, AdminModule],
  controllers: [
    ServicesController,
    PlansController,
    ContactDetailsController,
    AdminServicesController,
    AdminPlansController,
    AdminContactDetailsController,
    AdminContentPreviewController,
    ContentPreviewSessionsController,
  ],
  providers: [ContentService, PlansService, ContactDetailsService, ContentPreviewService],
})
export class ContentModule {}
