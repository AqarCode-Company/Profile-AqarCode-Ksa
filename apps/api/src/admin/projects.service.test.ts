import { describe, expect, test } from "bun:test";
import type { AdminUser } from "@prisma/client";

import type { PrismaService } from "../prisma/prisma.service";
import type { AuditInput, AuthService } from "./auth.service";
import { ProjectsService } from "./projects.service";

const actor = { id: "admin_1", role: "OWNER" } as AdminUser;

const validBody = {
  slug: "dahab-hostel",
  titleEn: "Dahab Hostel",
  titleAr: "دهب هوستل",
  summaryEn: "A hostel",
  summaryAr: "هوستل",
  descriptionEn: "Long description",
  descriptionAr: "وصف",
  category: "hotels",
  stack: ["Next.js"],
  coverImage: "/images/dahab.webp",
  demoUrl: null,
  repoUrl: null,
  featured: false,
  sortOrder: 1,
  status: "DRAFT",
  version: "v1",
  secondaryImage: null,
  components: [
    { nameEn: "Booking", nameAr: "حجز", descriptionEn: "d", descriptionAr: "و", tech: ["X"] },
  ],
  related: [{ slug: "stayro", labelAr: null, labelEn: null }],
};

type Options = {
  readonly existingProject?: { id: string; slug: string } | null;
  readonly slugTaken?: boolean;
  readonly knownSlugs?: string[];
  readonly auditThrows?: boolean;
};

/**
 * A Prisma stand-in that refuses every write made outside a transaction. That is what makes
 * the partial-update test meaningful: if the service ever goes back to writing the project
 * row first and the lists afterwards, this harness fails the test instead of quietly passing.
 */
function harness(options: Options = {}) {
  let inTransaction = false;
  const calls = { transactions: 0, writes: 0, outsideWrites: 0 };
  const audits: AuditInput[] = [];
  const created: Record<string, unknown>[] = [];
  const order: string[] = [];

  const guard = (label: string) => {
    calls.writes += 1;
    order.push(label);
    if (!inTransaction) {
      calls.outsideWrites += 1;
      throw new Error(`write outside transaction: ${label}`);
    }
  };

  const project = {
    findMany: async (args?: { where?: { slug?: { in?: string[] } } }) => {
      const wanted = args?.where?.slug?.in ?? [];
      const known = options.knownSlugs ?? ["stayro"];
      return wanted
        .filter((slug) => known.includes(slug))
        .map((slug) => ({ id: `id_${slug}`, slug }));
    },
    count: async () => 1,
    findUnique: async () =>
      options.existingProject === undefined ? null : options.existingProject,
    findUniqueOrThrow: async () => ({
      id: "proj_1",
      slug: "dahab-hostel",
      components: [],
      relationsOut: [],
    }),
    create: async (args: { data: Record<string, unknown> }) => {
      guard("project.create");
      created.push(args.data);
      return {
        id: "proj_1",
        slug: "dahab-hostel",
        status: "DRAFT",
        components: [],
        relationsOut: [],
      };
    },
    update: async () => {
      guard("project.update");
      return { id: "proj_1", slug: "dahab-hostel" };
    },
    delete: async () => {
      guard("project.delete");
      return { id: "proj_1" };
    },
  };

  const projectComponent = {
    deleteMany: async () => {
      guard("component.deleteMany");
      return { count: 0 };
    },
    createMany: async (args: { data: unknown[] }) => {
      guard("component.createMany");
      return { count: args.data.length };
    },
  };

  const projectRelation = {
    deleteMany: async () => {
      guard("relation.deleteMany");
      return { count: 0 };
    },
    createMany: async (args: { data: unknown[] }) => {
      guard("relation.createMany");
      return { count: args.data.length };
    },
  };

  const tx = { project, projectComponent, projectRelation };
  const prisma = {
    ...tx,
    $transaction: async (run: (client: unknown) => Promise<unknown>) => {
      calls.transactions += 1;
      inTransaction = true;
      try {
        return await run(tx);
      } finally {
        inTransaction = false;
      }
    },
  } as unknown as PrismaService;

  const auth = {
    recordAuditStrict: async (_client: unknown, input: AuditInput) => {
      if (options.auditThrows) throw new Error("audit write failed");
      audits.push(input);
    },
  } as unknown as AuthService;

  return { service: new ProjectsService(prisma, auth), calls, audits, created, order };
}

describe("ProjectsService", () => {
  test("creates a project, its components and its relations in one transaction", async () => {
    const { service, calls, audits, created } = harness();
    const result = await service.create(actor, validBody);

    expect(result.ok).toBe(true);
    expect(calls.transactions).toBe(1);
    expect(calls.outsideWrites).toBe(0);
    expect(created[0]?.["slug"]).toBe("dahab-hostel");
    expect(audits[0]?.action).toBe("project.create");
  });

  test("refuses a slug that is already taken, without writing", async () => {
    const { service, calls } = harness({
      slugTaken: true,
      existingProject: { id: "p", slug: "x" },
    });
    const result = await service.create(actor, validBody);

    expect(result).toEqual({ ok: false, status: 409, error: "slug_taken" });
    expect(calls.writes).toBe(0);
  });

  test("refuses a relation to the project itself", async () => {
    const { service, calls } = harness();
    const result = await service.create(actor, {
      ...validBody,
      related: [{ slug: "dahab-hostel", labelAr: null, labelEn: null }],
    });

    expect(result).toEqual({ ok: false, status: 400, error: "relation_self" });
    expect(calls.writes).toBe(0);
  });

  test("refuses a relation to a project that does not exist", async () => {
    const { service, calls } = harness();
    const result = await service.create(actor, {
      ...validBody,
      related: [{ slug: "ghost", labelAr: null, labelEn: null }],
    });

    expect(result).toEqual({ ok: false, status: 400, error: "relation_missing" });
    expect(calls.writes).toBe(0);
  });

  test("updates the row, both lists and the audit in a single transaction", async () => {
    const { service, calls, audits, order } = harness({
      existingProject: { id: "proj_1", slug: "dahab-hostel" },
    });
    const result = await service.update(actor, "dahab-hostel", {
      titleEn: "New title",
      components: validBody.components,
      related: [{ slug: "stayro", labelAr: null, labelEn: null }],
    });

    expect(result.ok).toBe(true);
    expect(calls.transactions).toBe(1);
    expect(calls.outsideWrites).toBe(0);
    expect(order).toEqual([
      "project.update",
      "component.deleteMany",
      "component.createMany",
      "relation.deleteMany",
      "relation.createMany",
    ]);
    expect(audits[0]?.action).toBe("project.update");
  });

  test("a bad relation aborts the update before the row is touched", async () => {
    const { service, calls } = harness({ existingProject: { id: "proj_1", slug: "dahab-hostel" } });
    const result = await service.update(actor, "dahab-hostel", {
      titleEn: "New title",
      related: [{ slug: "ghost", labelAr: null, labelEn: null }],
    });

    expect(result).toEqual({ ok: false, status: 400, error: "relation_missing" });
    expect(calls.writes).toBe(0);
    expect(calls.order ?? []).toEqual([]);
  });

  test("an audit failure fails the whole update, with nothing written outside the transaction", async () => {
    const { service, calls } = harness({
      existingProject: { id: "proj_1", slug: "dahab-hostel" },
      auditThrows: true,
    });

    await expect(
      service.update(actor, "dahab-hostel", { titleEn: "New title", components: [] }),
    ).rejects.toThrow("audit write failed");
    expect(calls.transactions).toBe(1);
    expect(calls.outsideWrites).toBe(0);
  });

  test("answers not found for a project that is not there", async () => {
    const { service, calls } = harness({ existingProject: null });
    expect(await service.update(actor, "ghost", { titleEn: "x" })).toEqual({
      ok: false,
      status: 404,
      error: "not_found",
    });
    expect(calls.writes).toBe(0);
  });

  test("deletes in one transaction with its audit, and answers not found when absent", async () => {
    const present = harness({ existingProject: { id: "proj_1", slug: "dahab-hostel" } });
    expect(await present.service.remove(actor, "dahab-hostel")).toEqual({ ok: true, value: true });
    expect(present.calls.transactions).toBe(1);
    expect(present.audits[0]?.action).toBe("project.delete");

    const absent = harness({ existingProject: null });
    expect(await absent.service.remove(actor, "ghost")).toEqual({
      ok: false,
      status: 404,
      error: "not_found",
    });
    expect(absent.calls.writes).toBe(0);
  });

  test("refuses a category the dashboard does not know", async () => {
    const { service } = harness();
    expect(await service.list({ category: "spaceships" })).toEqual({
      ok: false,
      status: 400,
      error: "category_invalid",
    });
  });
});
