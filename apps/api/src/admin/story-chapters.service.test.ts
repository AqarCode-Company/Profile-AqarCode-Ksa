import { describe, expect, test } from "bun:test";
import type { AdminUser, StoryChapter } from "@prisma/client";

import type { PrismaService } from "../prisma/prisma.service";
import type { AuditInput, AuthService } from "./auth.service";
import { StoryChaptersService } from "./story-chapters.service";

const actor = { id: "admin_1", role: "OWNER" } as AdminUser;

const validBody = {
  slug: "first-build",
  year: "2024",
  sectorAr: "عقارات",
  sectorEn: "Real estate",
  titleAr: "أول بناء",
  titleEn: "First build",
  bodyAr: "نص",
  bodyEn: "text",
  projects: ["dahab-hostel"],
  stack: ["Next.js"],
};

function chapter(overrides: Partial<StoryChapter> = {}): StoryChapter {
  return {
    id: "ch_1",
    slug: "first-build",
    year: "2024",
    sectorAr: "عقارات",
    sectorEn: "Real estate",
    titleAr: "أول بناء",
    titleEn: "First build",
    bodyAr: "نص",
    bodyEn: "text",
    projects: ["dahab-hostel"],
    stack: ["Next.js"],
    published: true,
    sortOrder: 0,
    createdAt: new Date(0),
    updatedAt: new Date(0),
    ...overrides,
  } as StoryChapter;
}

type Options = {
  readonly existing?: StoryChapter | null;
  readonly slugTaken?: boolean;
  readonly auditThrows?: boolean;
};

function harness(options: Options = {}) {
  const calls = { create: 0, update: 0, delete: 0, transactions: 0 };
  const audits: AuditInput[] = [];

  const storyChapter = {
    findMany: async () => [chapter()],
    findUnique: async (args: { where: { slug?: string } }) => {
      if (args.where.slug !== undefined) return options.slugTaken ? { id: "ch_other" } : null;
      return options.existing ?? null;
    },
    create: async (args: { data: Record<string, unknown> }) => {
      calls.create += 1;
      return chapter(args.data as Partial<StoryChapter>);
    },
    update: async (args: { where: { id: string }; data: Record<string, unknown> }) => {
      calls.update += 1;
      return chapter({ ...(args.data as Partial<StoryChapter>), id: args.where.id });
    },
    delete: async () => {
      calls.delete += 1;
      return chapter();
    },
  };

  const prisma = {
    storyChapter,
    $transaction: async (run: (tx: unknown) => Promise<unknown>) => {
      calls.transactions += 1;
      return run({ storyChapter });
    },
  } as unknown as PrismaService;

  const auth = {
    recordAuditStrict: async (_client: unknown, input: AuditInput) => {
      if (options.auditThrows) throw new Error("audit write failed");
      audits.push(input);
    },
  } as unknown as AuthService;

  return { service: new StoryChaptersService(prisma, auth), calls, audits };
}

describe("StoryChaptersService", () => {
  test("creates a chapter and records the audit inside the same transaction", async () => {
    const { service, calls, audits } = harness();
    const result = await service.create(actor, validBody);

    expect(result.ok).toBe(true);
    expect(calls.create).toBe(1);
    expect(calls.transactions).toBe(1);
    expect(audits[0]?.action).toBe("story.create");
    expect(audits[0]?.entityId).toBe("ch_1");
  });

  test("refuses invalid input before touching the database", async () => {
    const { service, calls } = harness();
    const result = await service.create(actor, { slug: "" });

    expect(result).toEqual({ ok: false, status: 400, error: "slug_invalid" });
    expect(calls.create).toBe(0);
    expect(calls.transactions).toBe(0);
  });

  test("refuses a slug another chapter already holds", async () => {
    const { service, calls } = harness({ slugTaken: true });
    const result = await service.create(actor, validBody);

    expect(result).toEqual({ ok: false, status: 409, error: "slug_taken" });
    expect(calls.create).toBe(0);
  });

  test("fails the whole change when the audit cannot be written", async () => {
    const { service, calls } = harness({ auditThrows: true });

    await expect(service.create(actor, validBody)).rejects.toThrow("audit write failed");
    expect(calls.transactions).toBe(1);
  });

  test("updates only the fields the patch carries", async () => {
    const { service, audits } = harness({ existing: chapter() });
    const result = await service.update(actor, "ch_1", { titleEn: "Second build" });

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.titleEn).toBe("Second build");
    expect(audits[0]?.action).toBe("story.update");
    expect(audits[0]?.detail).toEqual({ fields: ["titleEn"] });
  });

  test("answers not found for a chapter that is not there", async () => {
    const { service, calls } = harness({ existing: null });
    const result = await service.update(actor, "missing", { titleEn: "x" });

    expect(result).toEqual({ ok: false, status: 404, error: "not_found" });
    expect(calls.update).toBe(0);
  });

  test("refuses a rename onto a slug another chapter holds", async () => {
    const { service, calls } = harness({ existing: chapter(), slugTaken: true });
    const result = await service.update(actor, "ch_1", { slug: "taken" });

    expect(result).toEqual({ ok: false, status: 409, error: "slug_taken" });
    expect(calls.update).toBe(0);
  });

  test("deletes with an audit record, and answers not found when absent", async () => {
    const present = harness({ existing: chapter() });
    expect(await present.service.remove(actor, "ch_1")).toEqual({ ok: true, value: true });
    expect(present.calls.delete).toBe(1);
    expect(present.audits[0]?.action).toBe("story.delete");

    const absent = harness({ existing: null });
    expect(await absent.service.remove(actor, "missing")).toEqual({
      ok: false,
      status: 404,
      error: "not_found",
    });
    expect(absent.calls.delete).toBe(0);
  });
});
