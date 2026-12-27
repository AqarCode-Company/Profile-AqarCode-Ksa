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

  /** The site's exchange, run here so the site stops writing this table itself. */
  async redeem(token: string): Promise<PreviewSession | null> {
    return redeemPreviewToken(this.prisma, token);
  }

  /** What a redeemed session may preview. */
  async lookup(session: string) {
    return lookupPreviewSession(this.prisma, session);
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

/** A redeemed token: the session secret the caller keeps, and what it is allowed to preview. */
export type PreviewSession = {
  readonly session: string;
  readonly contentType: PreviewContentType;
  readonly contentId: string;
  readonly expiresAt: Date;
};

/** A token is the browser's query secret; the session is what it gets in exchange. */
const TOKEN_MIN = 32;
const TOKEN_MAX = 128;

/**
 * Exchanges a single-use token for a session, exactly as the site's own route does: one
 * statement claims the row only while it is unredeemed and unexpired, so two callers racing
 * the same link cannot both win. A used, expired or unknown token is indistinguishable.
 */
export async function redeemPreviewToken(
  prisma: {
    contentPreviewToken: {
      updateMany: (args: any) => Promise<{ count: number }>;
      findUnique: (args: any) => Promise<{
        contentType: PreviewContentType;
        contentId: string;
        expiresAt: Date;
      } | null>;
    };
  },
  token: string,
): Promise<PreviewSession | null> {
  if (typeof token !== "string" || token.length < TOKEN_MIN || token.length > TOKEN_MAX)
    return null;

  const now = new Date();
  const session = randomBytes(32).toString("base64url");
  const sessionTokenHash = hash(session);

  const claimed = await prisma.contentPreviewToken.updateMany({
    where: {
      tokenHash: hash(token),
      sessionTokenHash: null,
      redeemedAt: null,
      expiresAt: { gt: now },
    },
    data: { sessionTokenHash, redeemedAt: now },
  });
  if (claimed.count !== 1) return null;

  const grant = await prisma.contentPreviewToken.findUnique({ where: { sessionTokenHash } });
  if (!grant || grant.expiresAt.getTime() <= Date.now()) return null;

  return {
    session,
    contentType: grant.contentType,
    contentId: grant.contentId,
    expiresAt: grant.expiresAt,
  };
}

/** What a session may preview, or null when it is unknown, unclaimed or expired. */
export async function lookupPreviewSession(
  prisma: {
    contentPreviewToken: {
      findUnique: (args: any) => Promise<{
        contentType: PreviewContentType;
        contentId: string;
        expiresAt: Date;
        redeemedAt: Date | null;
      } | null>;
    };
  },
  session: string,
): Promise<{ contentType: PreviewContentType; contentId: string; expiresAt: Date } | null> {
  if (typeof session !== "string" || session.length < TOKEN_MIN || session.length > TOKEN_MAX) {
    return null;
  }

  const grant = await prisma.contentPreviewToken.findUnique({
    where: { sessionTokenHash: hash(session) },
  });
  if (!grant || !grant.redeemedAt || grant.expiresAt.getTime() <= Date.now()) return null;

  return {
    contentType: grant.contentType,
    contentId: grant.contentId,
    expiresAt: grant.expiresAt,
  };
}

export function hashContentPreviewToken(token: string): string {
  return hash(token);
}

function hash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
