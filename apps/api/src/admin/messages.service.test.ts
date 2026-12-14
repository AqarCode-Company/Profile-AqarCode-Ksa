import { describe, expect, test } from "bun:test";
import type { AdminUser, ContactMessage } from "@prisma/client";

import type { PrismaService } from "../prisma/prisma.service";
import type { AuditInput, AuthService } from "./auth.service";
import { MessagesService } from "./messages.service";

const actor = { id: "admin_1", role: "OWNER" } as AdminUser;

function message(overrides: Partial<ContactMessage> = {}): ContactMessage {
  return {
    id: "msg_1",
    name: "Sara",
    email: "sara@example.com",
    phone: null,
    subject: "New site",
    message: "Hello",
    status: "NEW",
    readAt: null,
    createdAt: new Date(0),
    updatedAt: new Date(0),
    ...overrides,
  } as ContactMessage;
}

type Options = {
  readonly existing?: ContactMessage | null;
  readonly auditThrows?: boolean;
  readonly rows?: ContactMessage[];
  readonly total?: number;
};

function harness(options: Options = {}) {
  const calls = { update: 0, transactions: 0, findMany: 0 };
  const audits: AuditInput[] = [];
  const updates: Record<string, unknown>[] = [];
  const wheres: unknown[] = [];

  const contactMessage = {
    findMany: async (args: { where: unknown }) => {
      calls.findMany += 1;
      wheres.push(args.where);
      return options.rows ?? [message()];
    },
    count: async () => options.total ?? 1,
    findUnique: async () => (options.existing === undefined ? message() : options.existing),
    update: async (args: { data: Record<string, unknown> }) => {
      calls.update += 1;
      updates.push(args.data);
      return message({ ...(args.data as Partial<ContactMessage>) });
    },
  };

  const prisma = {
    contactMessage,
    $transaction: async (run: (tx: unknown) => Promise<unknown>) => {
      calls.transactions += 1;
      return run({ contactMessage });
    },
  } as unknown as PrismaService;

  const auth = {
    recordAuditStrict: async (_client: unknown, input: AuditInput) => {
      if (options.auditThrows) throw new Error("audit write failed");
      audits.push(input);
    },
  } as unknown as AuthService;

  return { service: new MessagesService(prisma, auth), calls, audits, updates, wheres };
}

describe("MessagesService", () => {
  test("lists newest first by default and reports the page", async () => {
    const { service, calls } = harness({ total: 23 });
    const result = await service.list({});

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.page).toBe(1);
      expect(result.value.total).toBe(23);
      expect(result.value.totalPages).toBeGreaterThan(1);
    }
    expect(calls.findMany).toBe(1);
  });

  test("refuses a sort column the endpoint does not expose", async () => {
    const { service, calls } = harness();
    const result = await service.list({ sort: "message" });

    expect(result).toEqual({ ok: false, status: 400, error: "sort_invalid" });
    expect(calls.findMany).toBe(0);
  });

  test("refuses an unknown status filter", async () => {
    const { service } = harness();
    const result = await service.list({ status: "NOPE" });

    expect(result).toEqual({ ok: false, status: 400, error: "status_invalid" });
  });

  test("searches across name, email, subject and message", async () => {
    const { service, wheres } = harness();
    await service.list({ q: " sara " });

    const where = wheres[0] as { OR?: Record<string, unknown>[] };
    expect(where.OR?.length).toBe(4);
    expect(Object.keys(where.OR?.[0] ?? {})).toEqual(["name"]);
  });

  test("stamps readAt the first time a message leaves NEW", async () => {
    const { service, updates, audits } = harness({ existing: message() });
    const result = await service.updateStatus(actor, "msg_1", { status: "READ" });

    expect(result.ok).toBe(true);
    expect(updates[0]?.["readAt"]).toBeInstanceOf(Date);
    expect(audits[0]?.detail).toEqual({ from: "NEW", to: "READ" });
  });

  test("never moves an existing readAt", async () => {
    const read = message({ status: "READ", readAt: new Date(1000) });
    const { service, updates } = harness({ existing: read });
    await service.updateStatus(actor, "msg_1", { status: "DONE" });

    const data = updates[0] ?? {};
    expect("readAt" in data).toBe(false);
  });

  test("refuses an unknown status and answers not found for a missing message", async () => {
    const invalid = harness();
    expect(await invalid.service.updateStatus(actor, "msg_1", { status: "NOPE" })).toEqual({
      ok: false,
      status: 400,
      error: "status_invalid",
    });
    expect(invalid.calls.update).toBe(0);

    const missing = harness({ existing: null });
    expect(await missing.service.updateStatus(actor, "nope", { status: "READ" })).toEqual({
      ok: false,
      status: 404,
      error: "not_found",
    });
    expect(missing.calls.update).toBe(0);
  });

  test("fails the whole change when the audit cannot be written", async () => {
    const { service, calls } = harness({ auditThrows: true });

    await expect(service.updateStatus(actor, "msg_1", { status: "READ" })).rejects.toThrow(
      "audit write failed",
    );
    expect(calls.transactions).toBe(1);
  });
});
