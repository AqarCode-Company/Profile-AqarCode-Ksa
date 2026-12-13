import { Body, Controller, Get, Headers, HttpCode, Post, Query, Req, Res } from "@nestjs/common";
import type { AdminIdentity } from "@ms-realestate/contracts";
import type { AdminUser } from "@prisma/client";
import type { Request, Response } from "express";

import { PrismaService } from "../prisma/prisma.service";
import { AuthService, verifyPassword } from "./auth.service";

/** Never leak the password hash, whatever the row holds. */
export function toIdentity(user: AdminUser): AdminIdentity {
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

function bearer(header: string | undefined): string | null {
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (!scheme || scheme.toLowerCase() !== "bearer" || !token) return null;
  return token;
}

@Controller("admin")
export class AdminController {
  constructor(
    private readonly auth: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  /** Sign-in answers a bearer token and the identity; every failure looks the same. */
  @Post("login")
  @HttpCode(200)
  async login(
    @Body() body: unknown,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<
    | { ok: true; token: string; expiresAt: string; admin: AdminIdentity }
    | { ok: false; error: string }
  > {
    const raw = (body ?? {}) as Record<string, unknown>;
    const email = typeof raw["email"] === "string" ? raw["email"].trim().toLowerCase() : "";
    const password = typeof raw["password"] === "string" ? raw["password"] : "";

    const key = `${email}:${req.ip ?? "unknown"}`;
    if (this.auth.tooManyAttempts(key)) {
      res.status(429);
      return { ok: false, error: "too_many_attempts" };
    }

    if (!email || !password) {
      res.status(400);
      return { ok: false, error: "credentials_required" };
    }

    const admin = await this.prisma.adminUser.findUnique({ where: { email } });
    const valid = admin ? await verifyPassword(admin.passwordHash, password) : false;

    if (!admin || !valid) {
      this.auth.noteFailedAttempt(key);
      await this.auth.recordAudit({
        adminUserId: admin?.id ?? null,
        action: "admin.login_failed",
        entity: "AdminUser",
        entityId: admin?.id ?? null,
      });
      res.status(401);
      return { ok: false, error: "invalid_credentials" };
    }

    this.auth.clearAttempts(key);
    const session = await this.auth.createSession(admin.id, {
      ip: req.ip ?? null,
      userAgent: req.header("user-agent") ?? null,
    });
    await this.prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });
    await this.auth.recordAudit({
      adminUserId: admin.id,
      action: "admin.login",
      entity: "AdminUser",
      entityId: admin.id,
    });

    return {
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt.toISOString(),
      admin: toIdentity(admin),
    };
  }

  @Get("session")
  async session(
    @Headers("authorization") header: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; admin: AdminIdentity } | { ok: false; error: string }> {
    const admin = await this.auth.resolveSession(bearer(header));
    if (!admin) {
      res.status(401);
      return { ok: false, error: "not_signed_in" };
    }
    return { ok: true, admin: toIdentity(admin) };
  }

  @Post("logout")
  @HttpCode(200)
  async logout(@Headers("authorization") header: string | undefined): Promise<{ ok: true }> {
    const token = bearer(header);
    const admin = await this.auth.resolveSession(token);
    await this.auth.deleteSession(token);
    if (admin) {
      await this.auth.recordAudit({
        adminUserId: admin.id,
        action: "admin.logout",
        entity: "AdminUser",
        entityId: admin.id,
      });
    }
    return { ok: true };
  }

  /** Newest first, capped, and only for a signed-in admin. */
  @Get("audit")
  async audit(
    @Headers("authorization") header: string | undefined,
    @Query("limit") limitRaw: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{; ok: true; entries: readonly unknown[] } | { ok: false; error: string }> {
    const admin = await this.auth.resolveSession(bearer(header));
    if (!admin) {
      res.status(401);
      return { ok: false, error: "not_signed_in" };
    }

    const parsed = Number(limitRaw ?? 50);
    const take = Number.isFinite(parsed) ? Math.min(Math.max(Math.trunc(parsed), 1), 200) : 50;

    const entries = await this.prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take,
      select: {
        id: true,
        action: true,
        entity: true,
        entityId: true,
        createdAt: true,
        adminUserId: true,
      },
    });

    return { ok: true, entries };
  }
}
