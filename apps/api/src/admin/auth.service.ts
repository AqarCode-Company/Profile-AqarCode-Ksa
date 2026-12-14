import { createHash, randomBytes } from "node:crypto";

import { Injectable } from "@nestjs/common";
import { hash, verify } from "@node-rs/argon2";
import type { AdminUser, Prisma } from "@prisma/client";
import { ADMIN_SESSION_TTL_DAYS } from "@ms-realestate/contracts";

import { currentRequestContext } from "../observability/request-context";
import { PrismaService } from "../prisma/prisma.service";

/** The dashboard cookie's life, from the contracts package: the token must not outlive it. */
export const SESSION_TTL_DAYS = ADMIN_SESSION_TTL_DAYS;
const SESSION_TTL_MS = SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

export interface SessionMeta {
  readonly ip?: string | null;
  readonly userAgent?: string | null;
}

/** argon2id, the current default for password storage. */
export function hashPassword(password: string): Promise<string> {
  return hash(password);
}

/** A wrong password and a corrupt hash are the same answer: false. */
export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}

/** 256 bits of entropy, URL-safe, never stored raw. */
export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

/** Only the hash is stored, so a database leak does not hand out live sessions. */
export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

@Injectable()
export class AuthService {
  /**
   * Best-effort login throttle. Each instance keeps its own window, so this slows a
   * single attacker down rather than stopping a distributed one.
   */
  private readonly attempts = new Map<string, { count: number; resetAt: number }>();

  constructor(private readonly prisma: PrismaService) {}

  tooManyAttempts(key: string): boolean {
    const entry = this.attempts.get(key);
    if (!entry) return false;
    if (entry.resetAt <= Date.now()) {
      this.attempts.delete(key);
      return false;
    }
    return entry.count >= MAX_ATTEMPTS;
  }

  noteFailedAttempt(key: string): void {
    const now = Date.now();
    const entry = this.attempts.get(key);
    if (!entry || entry.resetAt <= now) {
      this.attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
      return;
    }
    entry.count += 1;
  }

  clearAttempts(key: string): void {
    this.attempts.delete(key);
  }

  async findAdminByEmail(email: string): Promise<AdminUser | null> {
    return this.prisma.adminUser.findUnique({ where: { email } });
  }

  async markLogin(adminUserId: string): Promise<void> {
    await this.prisma.adminUser.update({
      where: { id: adminUserId },
      data: { lastLoginAt: new Date() },
    });
  }

  async createSession(
    adminUserId: string,
    meta: SessionMeta = {},
  ): Promise<{ token: string; expiresAt: Date }> {
    const token = generateSessionToken();
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    await this.prisma.adminSession.create({
      data: {
        tokenHash: hashSessionToken(token),
        adminUserId,
        expiresAt,
        createdIp: meta.ip ?? null,
        userAgent: meta.userAgent ?? null,
      },
    });

    return { token, expiresAt };
  }

  /** Resolves a raw bearer token to an admin, or null. Expired rows are removed on sight. */
  async resolveSession(token: string | undefined | null): Promise<AdminUser | null> {
    if (!token) return null;

    const session = await this.prisma.adminSession.findUnique({
      where: { tokenHash: hashSessionToken(token) },
      include: { adminUser: true },
    });

    if (!session) return null;

    if (session.expiresAt.getTime() <= Date.now()) {
      await this.prisma.adminSession.delete({ where: { id: session.id } }).catch(() => undefined);
      return null;
    }

    return session.adminUser;
  }

  async deleteSession(token: string | undefined | null): Promise<void> {
    if (!token) return;
    await this.prisma.adminSession.deleteMany({
      where: { tokenHash: hashSessionToken(token) },
    });
  }

  /** Best effort: an audit failure must never fail the action it describes. */
  async recordAudit(input: AuditInput): Promise<void> {
    try {
      await this.prisma.auditLog.create({ data: auditData(input) });
    } catch (error) {
      // Keep auth available during an audit-store outage, but leave a safe operational signal.
      // Do not include entity IDs or audit detail: these can contain email addresses or IPs.
      console.error(
        JSON.stringify({
          event: "audit_log_write_failed",
          action: input.action,
          entity: input.entity,
          errorType: error instanceof Error ? error.constructor.name : "UnknownError",
        }),
      );
    }
  }

  /**
   * Writes the audit record inside a caller's transaction and lets a failure through, so the
   * change it describes rolls back with it. Use this for mutations that must not happen
   * unrecorded; `recordAudit` stays best-effort for read-path bookkeeping.
   */
  async recordAuditStrict(client: Prisma.TransactionClient, input: AuditInput): Promise<void> {
    await client.auditLog.create({ data: auditData(input) });
  }
}

export type AuditInput = {
  adminUserId: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  detail?: Prisma.InputJsonValue | null;
};

function auditData(input: AuditInput): Prisma.AuditLogUncheckedCreateInput {
  const detail = auditDetail(input.detail);
  return {
    adminUserId: input.adminUserId,
    action: input.action,
    entity: input.entity,
    entityId: input.entityId ?? null,
    ...(detail ? { detail } : {}),
  };
}

/**
 * The caller's `detail`, plus where the request came from. Every mutation records its actor
 * today but not its origin; the client address is the same fact for every row, so it is added
 * here once rather than passed down through six service signatures. A caller that sets `ip`
 * itself keeps its own value.
 */
function auditDetail(
  detail: Prisma.InputJsonValue | null | undefined,
): Prisma.InputJsonValue | null {
  const context = currentRequestContext();
  if (!context) return detail ?? null;

  const base =
    detail && typeof detail === "object" && !Array.isArray(detail)
      ? (detail as Record<string, Prisma.InputJsonValue>)
      : {};

  return {
    ...base,
    ip: base["ip"] ?? context.ip,
    userAgent: base["userAgent"] ?? context.userAgent,
  };
}
