import { describe, expect, test } from "bun:test";
import type { AdminUser } from "@prisma/client";

import type { PrismaService } from "../prisma/prisma.service";
import type { AuditInput, AuthService } from "../admin/auth.service";
import { ContactDetailsService } from "./contact-details.service";

const owner = { id: "admin_owner", role: "OWNER" } as AdminUser;

type Row = {
  id: string;
  status: "DRAFT" | "PUBLISHED";
  email: string;
  phone: string;
  phoneHref: string;
  whatsappHref: string;
  linkedinHref: string;
  githubHref: string;
  availabilityEn: string;
  availabilityAr: string;
  publishedAt: Date | null;
};

const complete = {
  email: "m.ssaid356@gmail.com",
  phone: "+20 10 2629 6173",
  phoneHref: "tel:+201026296173",
  whatsappHref: "https://wa.me/201026296173",
  linkedinHref: "https://linkedin.com/in/mostafasamirsaid",
  githubHref: "https://github.com/Mostafa-SAID7",
  availabilityEn: "Replies within one working day.",
  availabilityAr: "برد خلال يوم عمل.",
};

const baseRow: Row = { id: "site", status: "DRAFT", ...complete, publishedAt: null };

function harness(options: { existing?: Row | null; auditThrows?: boolean } = {}) {
  const calls = { transactions: 0, updates: 0, upserts: 0 };
  const audits: AuditInput[] = [];
  let row: Row | null = options.existing === undefined ? { ...baseRow } : options.existing;

  const contactDetail = {
    findUnique: async () => row,
    update: async (args: { data: Partial<Row> }) => {
      calls.updates += 1;
      row = { ...(row as Row), ...args.data };
      return row;
    },
    upsert: async (args: { create: Partial<Row>; update: Partial<Row> }) => {
      calls.upserts += 1;
      row = { ...(row ?? { ...baseRow }), ...args.create, ...args.update } as Row;
      return row;
    },
  };

  const prisma = {
    contactDetail,
    $transaction: async (run: (tx: unknown) => Promise<unknown>) => {
      calls.transactions += 1;
      return run({ contactDetail });
    },
  } as unknown as PrismaService;

  const auth = {
    recordAuditStrict: async (_client: unknown, input: AuditInput) => {
      if (options.auditThrows) throw new Error("audit write failed");
      audits.push(input);
    },
  } as unknown as AuthService;

  return {
    service: new ContactDetailsService(prisma, auth),
    calls,
    audits,
    current: () => row,
  };
}

describe("ContactDetailsService publish", () => {
  test("an incomplete record is refused before any transaction opens", async () => {
    const { service, calls, current } = harness({
      existing: { ...baseRow, availabilityAr: "" },
    });

    const result = await service.publish(owner);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("availability_required");
    expect(calls.transactions).toBe(0);
    expect(current()?.status).toBe("DRAFT");
  });

  test("a complete record publishes, and the audit row is written in the same transaction", async () => {
    const { service, calls, audits, current } = harness();

    const result = await service.publish(owner);

    expect(result.ok).toBe(true);
    expect(calls.transactions).toBe(1);
    expect(current()?.status).toBe("PUBLISHED");
    expect(current()?.publishedAt).not.toBeNull();
    expect(audits[0]?.action).toBe("contact.publish");
  });

  test("a failing audit write fails the publish instead of committing it silently", async () => {
    const { service } = harness({ auditThrows: true });

    await expect(service.publish(owner)).rejects.toThrow("audit write failed");
  });

  test("the public read returns nothing while the record is a draft", async () => {
    const { service } = harness();
    expect(await service.published()).toBeNull();
  });
});

describe("ContactDetailsService saveDraft", () => {
  const published: Row = { ...baseRow, status: "PUBLISHED", publishedAt: new Date(0) };

  test("a broken channel takes a published record off the site in the same save", async () => {
    const { service, audits, current } = harness({ existing: { ...published } });

    await service.saveDraft(owner, { ...complete, email: "not-an-email" });

    expect(current()?.status).toBe("DRAFT");
    expect(current()?.publishedAt).toBeNull();
    expect(audits[0]?.action).toBe("contact.withdraw");
    expect(audits[0]?.detail).toMatchObject({ reason: "email_invalid" });
  });

  test("a save that keeps every channel intact leaves a published record published", async () => {
    const { service, audits, current } = harness({ existing: { ...published } });

    await service.saveDraft(owner, { ...complete, availabilityEn: "Replies the same day." });

    expect(current()?.status).toBe("PUBLISHED");
    expect(audits[0]?.action).toBe("contact.draft");
  });
});
