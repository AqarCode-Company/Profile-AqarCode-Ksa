import { describe, expect, test } from "bun:test";
import type { AdminUser } from "@prisma/client";

import type { PrismaService } from "../prisma/prisma.service";
import type { AuditInput, AuthService } from "./auth.service";
import { TechGroupsService } from "./tech-groups.service";

const actor = { id: "admin_1", role: "OWNER" } as AdminUser;

const validBody = {
  titleAr: "الواجهة",
  titleEn: "Frontend",
  descriptionAr: "وصف",
  descriptionEn: "description",
  sortOrder: 1,
  items: [
    { name: "Next.js", nameAr: "نكست", iconKey: "next", isOther: false },
    { name: "React", nameAr: null, iconKey: null, isOther: false },
  ],
};

type Group = {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
};

const group: Group = {
  id: "tg_1",
  titleAr: "الواجهة",
  titleEn: "Frontend",
  descriptionAr: "وصف",
  descriptionEn: "description",
  sortOrder: 1,
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

type Options = {
  readonly existing?: Group | null;
  readonly auditThrows?: boolean;
};

function harness(options: Options = {}) {
  const calls = {
    create: 0,
    update: 0,
    delete: 0,
    deleteMany: 0,
    createMany: 0,
    transactions: 0,
  };
  const audits: AuditInput[] = [];
  const createdItems: { sortOrder: number; name: string }[][] = [];
  const replacedItems: { groupId: string; sortOrder: number; name: string }[][] = [];

  const withItems = (row: Group) => ({
    ...row,
    items: [{ id: "ti_1", name: "Next.js", sortOrder: 0 }],
  });

  const techGroup = {
    findMany: async () => [withItems(group)],
    findUnique: async () => (options.existing === undefined ? group : options.existing),
    findUniqueOrThrow: async () => withItems(group),
    create: async (args: {
      data: { items?: { create: { sortOrder: number; name: string }[] } };
    }) => {
      calls.create += 1;
      createdItems.push(args.data.items?.create ?? []);
      return withItems(group);
    },
    update: async () => {
      calls.update += 1;
      return group;
    },
    delete: async () => {
      calls.delete += 1;
      return group;
    },
  };

  const techItem = {
    deleteMany: async () => {
      calls.deleteMany += 1;
      return { count: 0 };
    },
    createMany: async (args: { data: { groupId: string; sortOrder: number; name: string }[] }) => {
      calls.createMany += 1;
      replacedItems.push(args.data);
      return { count: args.data.length };
    },
  };

  const prisma = {
    techGroup,
    techItem,
    $transaction: async (run: (tx: unknown) => Promise<unknown>) => {
      calls.transactions += 1;
      return run({ techGroup, techItem });
    },
  } as unknown as PrismaService;

  const auth = {
    recordAuditStrict: async (_client: unknown, input: AuditInput) => {
      if (options.auditThrows) throw new Error("audit write failed");
      audits.push(input);
    },
  } as unknown as AuthService;

  return {
    service: new TechGroupsService(prisma, auth),
    calls,
    audits,
    createdItems,
    replacedItems,
  };
}

describe("TechGroupsService", () => {
  test("creates the group and its items, then audits in the same transaction", async () => {
    const { service, calls, audits, createdItems } = harness();
    const result = await service.create(actor, validBody);

    expect(result.ok).toBe(true);
    expect(calls.create).toBe(1);
    expect(calls.transactions).toBe(1);
    expect(createdItems[0]?.map((item) => item.sortOrder)).toEqual([0, 1]);
    expect(audits[0]?.action).toBe("tech.create");
  });

  test("refuses invalid input before any transaction opens", async () => {
    const { service, calls } = harness();
    const result = await service.create(actor, { titleEn: "" });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(400);
    expect(calls.transactions).toBe(0);
    expect(calls.create).toBe(0);
  });

  test("replaces the item set when a patch carries items", async () => {
    const { service, calls, replacedItems, audits } = harness();
    const result = await service.update(actor, "tg_1", { items: validBody.items });

    expect(result.ok).toBe(true);
    expect(calls.deleteMany).toBe(1);
    expect(calls.createMany).toBe(1);
    expect(replacedItems[0]?.every((item) => item.groupId === "tg_1")).toBe(true);
    expect(audits[0]?.action).toBe("tech.update");
  });

  test("leaves the items alone when a patch does not carry them", async () => {
    const { service, calls } = harness();
    await service.update(actor, "tg_1", { titleEn: "Frontend and design" });

    expect(calls.update).toBe(1);
    expect(calls.deleteMany).toBe(0);
    expect(calls.createMany).toBe(0);
  });

  test("answers not found for a group that is not there", async () => {
    const { service, calls } = harness({ existing: null });
    const result = await service.update(actor, "missing", { titleEn: "x" });

    expect(result).toEqual({ ok: false, status: 404, error: "not_found" });
    expect(calls.update).toBe(0);
  });

  test("fails the whole change when the audit cannot be written", async () => {
    const { service, calls } = harness({ auditThrows: true });

    await expect(service.create(actor, validBody)).rejects.toThrow("audit write failed");
    expect(calls.transactions).toBe(1);
  });

  test("deletes with an audit record, and answers not found when absent", async () => {
    const present = harness();
    expect(await present.service.remove(actor, "tg_1")).toEqual({ ok: true, value: true });
    expect(present.calls.delete).toBe(1);
    expect(present.audits[0]?.action).toBe("tech.delete");

    const absent = harness({ existing: null });
    expect(await absent.service.remove(actor, "missing")).toEqual({
      ok: false,
      status: 404,
      error: "not_found",
    });
    expect(absent.calls.delete).toBe(0);
  });
});
