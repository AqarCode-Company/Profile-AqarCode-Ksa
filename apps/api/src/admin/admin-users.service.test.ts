import { describe, expect, test } from "bun:test";
import type { AdminUser } from "@prisma/client";

import type { PrismaService } from "../prisma/prisma.service";
import { AdminUsersService } from "./admin-users.service";
import type { AuditInput, AuthService } from "./auth.service";

const actor = { id: "admin_self", role: "OWNER" } as AdminUser;

function admin(overrides: Partial<AdminUser> = {}): AdminUser {
  return {
    id: "admin_1",
    email: "sara@aqarcode.dev",
    name: "Sara",
    role: "EDITOR",
    passwordHash: "hash",
    lastLoginAt: null,
    createdAt: new Date(0),
    updatedAt: new Date(0),
    ...overrides,
  } as AdminUser;
}

const validBody = {
  email: "new@aqarcode.dev",
  name: "New",
  role: "EDITOR",
  password: "a-long-enough-password",
};

type Options = {
  readonly existing?: AdminUser | null;
  readonly emailTaken?: boolean;
  readonly owners?: number;
  readonly auditThrows?: boolean;
};

function harness(options: Options = {}) {
  const calls = { create: 0, update: 0, delete: 0, transactions: 0 };
  const audits: AuditInput[] = [];
  const created: Record<string, unknown>[] = [];
  const updated: Record<string, unknown>[] = [];

  const adminUser = {
    findMany: async () => [admin()],
    count: async (args?: { where?: { role?: string } }) => {
      if (args?.where?.role === "OWNER") return options.owners ?? 2;
      return 1;
    },
    findUnique: async (args: { where: { email?: string; id?: string } }) => {
      if (args.where.email !== undefined) return options.emailTaken ? admin() : null;
      return options.existing === undefined ? admin() : options.existing;
    },
    create: async (args: { data: Record<string, unknown> }) => {
      calls.create += 1;
      created.push(args.data);
      return admin(args.data as Partial<AdminUser>);
    },
    update: async (args: { data: Record<string, unknown> }) => {
      calls.update += 1;
      updated.push(args.data);
      return admin(args.data as Partial<AdminUser>);
    },
    delete: async () => {
      calls.delete += 1;
      return admin();
    },
  };

  const prisma = {
    adminUser,
    $transaction: async (run: (tx: unknown) => Promise<unknown>) => {
      calls.transactions += 1;
      return run({ adminUser });
    },
  } as unknown as PrismaService;

  const auth = {
    recordAuditStrict: async (_client: unknown, input: AuditInput) => {
      if (options.auditThrows) throw new Error("audit write failed");
      audits.push(input);
    },
  } as unknown as AuthService;

  return { service: new AdminUsersService(prisma, auth), calls, audits, created, updated };
}

describe("AdminUsersService", () => {
  test("creates an account with a hashed password and audits it", async () => {
    const { service, calls, audits, created } = harness();
    const result = await service.create(actor, validBody);

    expect(result.ok).toBe(true);
    expect(calls.create).toBe(1);
    expect(created[0]?.["passwordHash"]).not.toBe(validBody.password);
    expect(String(created[0]?.["passwordHash"]).startsWith("$argon2")).toBe(true);
    expect(audits[0]?.action).toBe("admin.create");
  });

  test("refuses a duplicate email before creating anything", async () => {
    const { service, calls } = harness({ emailTaken: true });
    const result = await service.create(actor, validBody);

    expect(result).toEqual({ ok: false, status: 409, error: "email_taken" });
    expect(calls.create).toBe(0);
  });

  test("refuses an invalid body without opening a transaction", async () => {
    const { service, calls } = harness();
    const result = await service.create(actor, { email: "not-an-email" });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(400);
    expect(calls.transactions).toBe(0);
  });

  test("refuses to let an owner demote themselves", async () => {
    const { service, calls } = harness({ existing: admin({ id: actor.id, role: "OWNER" }) });
    const result = await service.update(actor, actor.id, { role: "EDITOR" });

    expect(result).toEqual({ ok: false, status: 409, error: "self_demote" });
    expect(calls.update).toBe(0);
  });

  test("refuses to demote the last owner", async () => {
    const { service, calls } = harness({ existing: admin({ role: "OWNER" }), owners: 1 });
    const result = await service.update(actor, "admin_1", { role: "EDITOR" });

    expect(result).toEqual({ ok: false, status: 409, error: "last_owner" });
    expect(calls.update).toBe(0);
  });

  test("allows demoting an owner when another owner remains", async () => {
    const { service, calls } = harness({ existing: admin({ role: "OWNER" }), owners: 2 });
    const result = await service.update(actor, "admin_1", { role: "EDITOR" });

    expect(result.ok).toBe(true);
    expect(calls.update).toBe(1);
  });

  test("records a password change under its own audit action", async () => {
    const { service, audits, updated } = harness({ existing: admin() });
    await service.update(actor, "admin_1", { password: "another-long-password" });

    expect(audits[0]?.action).toBe("admin.password");
    expect(updated[0]?.["passwordHash"]).not.toBe("another-long-password");
  });

  test("answers not found for an account that is not there", async () => {
    const { service, calls } = harness({ existing: null });
    expect(await service.update(actor, "nope", { name: "x" })).toEqual({
      ok: false,
      status: 404,
      error: "not_found",
    });
    expect(calls.update).toBe(0);
  });

  test("refuses to delete yourself, before touching the database", async () => {
    const { service, calls } = harness();
    const result = await service.remove(actor, actor.id);

    expect(result).toEqual({ ok: false, status: 409, error: "self_delete" });
    expect(calls.transactions).toBe(0);
  });

  test("refuses to delete the last owner, and deletes otherwise", async () => {
    const lastOwner = harness({ existing: admin({ role: "OWNER" }), owners: 1 });
    expect(await lastOwner.service.remove(actor, "admin_1")).toEqual({
      ok: false,
      status: 409,
      error: "last_owner",
    });
    expect(lastOwner.calls.delete).toBe(0);

    const other = harness({ existing: admin({ role: "EDITOR" }) });
    expect(await other.service.remove(actor, "admin_1")).toEqual({ ok: true, value: true });
    expect(other.calls.delete).toBe(1);
    expect(other.audits[0]?.action).toBe("admin.delete");
  });

  test("fails the whole change when the audit cannot be written", async () => {
    const { service, calls } = harness({ auditThrows: true });

    await expect(service.create(actor, validBody)).rejects.toThrow("audit write failed");
    expect(calls.transactions).toBe(1);
  });
});
