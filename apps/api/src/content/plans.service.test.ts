import { describe, expect, test } from "bun:test";
import type { AdminUser } from "@prisma/client";

import type { PrismaService } from "../prisma/prisma.service";
import type { AuditInput, AuthService } from "../admin/auth.service";
import { PlansService } from "./plans.service";

const owner = { id: "admin_owner", role: "OWNER" } as AdminUser;
const editor = { id: "admin_editor", role: "EDITOR" } as AdminUser;

type Plan = {
  id: string;
  status: "DRAFT" | "PUBLISHED";
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  featuresEn: string;
  featuresAr: string;
  deliveryEn: string;
  deliveryAr: string;
  priceEgp: number;
  priceSar: number;
  priceUsd: number;
  approvedPrices: string | null;
  approvedAt: Date | null;
  approvedById: string | null;
  sortOrder: number;
  publishedAt: Date | null;
};

const basePlan: Plan = {
  id: "starter",
  status: "DRAFT",
  nameEn: "Starter",
  nameAr: "البداية",
  descriptionEn: "One focused release.",
  descriptionAr: "إصدار واحد مركّز.",
  featuresEn: "Design\nBuild",
  featuresAr: "تصميم\nتنفيذ",
  deliveryEn: "5-7",
  deliveryAr: "٥-٧",
  priceEgp: 10000,
  priceSar: 3500,
  priceUsd: 500,
  approvedPrices: null,
  approvedAt: null,
  approvedById: null,
  sortOrder: 1,
  publishedAt: null,
};

type Options = {
  readonly existing?: Plan | null;
  readonly auditThrows?: boolean;
};

/**
 * The service against a fake Prisma that records what happened inside the transaction, so the tests
 * can assert that the write and its audit row travel together or not at all.
 */
function harness(options: Options = {}) {
  const calls = { transactions: 0, updates: 0, upserts: 0 };
  const audits: AuditInput[] = [];
  let row: Plan | null = options.existing === undefined ? { ...basePlan } : options.existing;

  const planCopy = {
    findUnique: async () => row,
    findMany: async () => (row ? [row] : []),
    update: async (args: { data: Partial<Plan> }) => {
      calls.updates += 1;
      row = { ...(row as Plan), ...args.data };
      return row;
    },
    upsert: async (args: { create: Partial<Plan>; update: Partial<Plan> }) => {
      calls.upserts += 1;
      row = { ...(row ?? { ...basePlan }), ...args.create, ...args.update } as Plan;
      return row;
    },
  };

  const prisma = {
    planCopy,
    $transaction: async (run: (tx: unknown) => Promise<unknown>) => {
      calls.transactions += 1;
      return run({ planCopy });
    },
  } as unknown as PrismaService;

  const auth = {
    recordAuditStrict: async (_client: unknown, input: AuditInput) => {
      if (options.auditThrows) throw new Error("audit write failed");
      audits.push(input);
    },
  } as unknown as AuthService;

  return { service: new PlansService(prisma, auth), calls, audits, current: () => row };
}

describe("PlansService publish", () => {
  test("an editor is refused before any transaction opens", async () => {
    const { service, calls, current } = harness();

    const result = await service.publish(editor, "starter");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(403);
      expect(result.error).toBe("owner_approval_required");
    }
    expect(calls.transactions).toBe(0);
    expect(current()?.status).toBe("DRAFT");
  });

  test("an owner's publish records the approval with the exact prices, in one transaction", async () => {
    const { service, calls, audits, current } = harness();

    const result = await service.publish(owner, "starter");

    expect(result.ok).toBe(true);
    expect(calls.transactions).toBe(1);
    expect(current()?.status).toBe("PUBLISHED");
    expect(current()?.approvedPrices).toBe("10000,3500,500");
    expect(current()?.approvedById).toBe(owner.id);
    expect(audits[0]?.action).toBe("plan.publish");
    expect(audits[0]?.detail).toMatchObject({ prices: "10000,3500,500", approvedBy: owner.id });
  });

  test("a failing audit write fails the publish instead of committing it silently", async () => {
    const { service, audits } = harness({ auditThrows: true });

    await expect(service.publish(owner, "starter")).rejects.toThrow("audit write failed");
    expect(audits).toHaveLength(0);
  });

  test("an editor may publish once the prices match the owner's approval", async () => {
    const { service, audits, current } = harness({
      existing: { ...basePlan, status: "DRAFT", approvedPrices: "10000,3500,500" },
    });

    const result = await service.publish(editor, "starter");

    expect(result.ok).toBe(true);
    expect(current()?.status).toBe("PUBLISHED");
    // An editor's publish does not touch the approval: it is the owner's record, not theirs.
    expect(current()?.approvedPrices).toBe("10000,3500,500");
    expect(audits[0]?.detail).toMatchObject({ approvedBy: null });
  });
});

describe("PlansService saveDraft", () => {
  const published: Plan = {
    ...basePlan,
    status: "PUBLISHED",
    approvedPrices: "10000,3500,500",
    publishedAt: new Date(0),
  };

  test("a copy edit leaves a published plan published", async () => {
    const { service, audits, current } = harness({ existing: { ...published } });

    await service.saveDraft(editor, "starter", {
      nameEn: "Starter",
      nameAr: "البداية",
      descriptionEn: "A reworded line.",
      descriptionAr: "سطر معدّل.",
      featuresEn: "Design\nBuild",
      featuresAr: "تصميم\nتنفيذ",
      deliveryEn: "5-7",
      deliveryAr: "٥-٧",
      priceEgp: 10000,
      priceSar: 3500,
      priceUsd: 500,
      sortOrder: 1,
    });

    expect(current()?.status).toBe("PUBLISHED");
    expect(audits[0]?.action).toBe("plan.draft");
  });

  test("an editor's price change withdraws the plan from the site in the same save", async () => {
    const { service, audits, current } = harness({ existing: { ...published } });

    await service.saveDraft(editor, "starter", {
      nameEn: "Starter",
      nameAr: "البداية",
      descriptionEn: "One focused release.",
      descriptionAr: "إصدار واحد مركّز.",
      featuresEn: "Design\nBuild",
      featuresAr: "تصميم\nتنفيذ",
      deliveryEn: "5-7",
      deliveryAr: "٥-٧",
      priceEgp: 12000,
      priceSar: 3500,
      priceUsd: 500,
      sortOrder: 1,
    });

    expect(current()?.status).toBe("DRAFT");
    expect(current()?.publishedAt).toBeNull();
    expect(audits[0]?.action).toBe("plan.withdraw");
    expect(audits[0]?.detail).toMatchObject({ reason: "owner_approval_required" });
  });
});
