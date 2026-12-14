import { createHash, randomBytes } from "node:crypto";

import { Injectable } from "@nestjs/common";

import { AuthService } from "../admin/auth.service";
import { PrismaService } from "../prisma/prisma.service";

export type PreviewContentType = "SERVICE" | "PLAN" | "CONTACT_DETAILS";
const PREVIEW_TTL_MS = 10 * 60 * 1000;

@Injectable()
export class ContentPreviewService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: AuthService,
  ) {}

  async targetExists(contentType: PreviewContentType, contentId: string): Promise<boolean> {
    if (contentType === "SERVICE") {
      return Boolean(await this.prisma.serviceCopy.findUnique({ where: { id: contentId } }));
    }
    if (contentType === "PLAN") {
      return Boolean(await this.prisma.planCopy.findUnique({ where: { id: contentId } }));
    }
    return Boolean(await this.prisma.contactDetail.findUnique({ where: { id: contentId } }));
  }

  async issue(
    adminUserId: string,
    contentType: PreviewContentType,
    contentId: string,
  ): Promise<{ token: string; expiresAt: Date }> {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + PREVIEW_TTL_MS);
    const token = randomBytes(32).toString("base64url");

    await this.prisma.contentPreviewToken.deleteMany({ where: { expiresAt: { lte: now } } });
    await this.prisma.contentPreviewToken.create({
      data: {
        tokenHash: hash(token),
        contentType,
        contentId,
        adminUserId,
        expiresAt,
      },
    });
    await this.auth.recordAudit({
      adminUserId,
      action: "content.preview_token_created",
      entity: contentType,
      entityId: contentId,
      detail: { expiresAt: expiresAt.toISOString() },
    });

    return { token, expiresAt };
  }
}

export function hashContentPreviewToken(token: string): string {
  return hash(token);
}

function hash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
