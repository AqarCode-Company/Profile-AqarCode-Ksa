import { PrismaClient } from "@prisma/client";

/**
 * One client per process. Next reloads modules in development, so the instance is kept
 * on globalThis there; in production each server instance creates exactly one.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
