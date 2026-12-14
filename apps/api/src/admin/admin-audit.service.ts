import { Injectable } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";

/** Read-only audit history query boundary for the admin API. */
@Injectable()
export class AdminAuditService {
  constructor(private readonly prisma: PrismaService) {}

  list(take: number) {
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take,
      select: {
        id: true,
        action: true,
        entity: true,
        entityId: true,
        createdAt: true,
        adminUserId: true,
        adminUser: { select: { name: true } },
      },
    });
  }
}
