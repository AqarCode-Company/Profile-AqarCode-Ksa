import { Injectable } from "@nestjs/common";
import type { AdminOverview } from "@ms-realestate/contracts";

import { PrismaService } from "../prisma/prisma.service";

/** Dashboard overview query aggregation; HTTP authorization stays in the controller. */
@Injectable()
export class AdminOverviewService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(): Promise<AdminOverview> {
    const [total, published, featured, messages, unread, admins] = await Promise.all([
      this.prisma.project.count(),
      this.prisma.project.count({ where: { status: "PUBLISHED" } }),
      this.prisma.project.count({ where: { featured: true } }),
      this.prisma.contactMessage.count(),
      this.prisma.contactMessage.count({ where: { status: "NEW" } }),
      this.prisma.adminUser.count(),
    ]);

    return {
      projects: { total, published, drafts: total - published, featured },
      messages: { total: messages, unread },
      admins,
    };
  }
}
