import { createHash, randomBytes } from "node:crypto";

import { hash, verify } from "@node-rs/argon2";
import type { Prisma } from "@prisma/client";

import { prisma } from "./prisma";

export const SESSION_COOKIE = "aq_admin_session";
export const SESSION_TTL_DAYS = 30;
const SESSION_TTL_MS = SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;

/**
 * argon2id, the current default for password storage. The library default algorithm is
 * Argon2id, and the constant is a const enum that isolatedModules cannot reference.
 */
export async function hashPassword(password: string): Promise<string> {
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

export interface SessionMeta {
  readonly ip?: string | null;
  readonly userAgent?: string | null;
}

export async function createSession(adminUserId: string, meta: SessionMeta = {}) {
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.adminSession.create({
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

/** Resolves a raw cookie value to an admin, or null. Expired rows are removed on sight. */
export async function resolveSession(token: string | undefined | null) {
  if (!token) return null;

  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: { adminUser: true },
  });

  if (!session) return null;

  if (session.expiresAt.getTime() <= Date.now()) {
    await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }

  return session.adminUser;
}

export async function deleteSession(token: string | undefined | null) {
  if (!token) return;
  await prisma.adminSession
    .deleteMany({ where: { tokenHash: hashSessionToken(token) } })
    .catch(() => undefined);
}

export async function recordAudit(input: {
  adminUserId: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  detail?: Prisma.InputJsonValue | null;
}) {
  await prisma.auditLog
    .create({
      data: {
        adminUserId: input.adminUserId,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId ?? null,
        ...(input.detail ? { detail: input.detail } : {}),
      },
    })
    .catch(() => undefined);
}

/**
 * Best-effort login throttle. Serverless instances each keep their own window, so this
 * slows a single attacker down rather than stopping a distributed one; the durable
 * version belongs with the WAF or a shared store.
 */
const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

export function tooManyAttempts(key: string): boolean {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (entry.resetAt <= Date.now()) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

export function noteFailedAttempt(key: string): void {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  entry.count += 1;
}

export function clearAttempts(key: string): void {
  attempts.delete(key);
}
