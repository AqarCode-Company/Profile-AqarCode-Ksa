import { Injectable } from "@nestjs/common";
import type { AdminUser, Prisma } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { parseTechGroup, parseTechGroupPatch } from "../tech/tech-input";
import { AuthService } from "./auth.service";

export type TechGroupRefusal = {
  readonly ok: false;
  readonly status: 400 | 404;
  readonly error: string;
};

export type TechGroupResult<T> = { readonly ok: true; readonly value: T } | TechGroupRefusal;

type GroupWithItems = Prisma.TechGroupGetPayload<{ include: { items: true } }>;

const itemsOrder = {
  items: { orderBy: [{ sortOrder: "asc" as const }, { name: "asc" as const }] },
};

/**
 * The technology-group use case: validation, the group, its items and the audit record.
 *
 * Items are replaced as a set, so a group and its list cannot drift apart: the delete and the
 * create happen in the same transaction as the group update, and the audit record is written
 * inside it too. Before this, the audit was best-effort and outside the transaction.
 */
@Injectable()
export class TechGroupsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: AuthService,
  ) {}

  async list(): Promise<readonly GroupWithItems[]> {
    return this.prisma.techGroup.findMany({
      orderBy: [{ sortOrder: "asc" }, { titleEn: "asc" }],
      include: itemsOrder,
    });
  }

  async create(actor: AdminUser, body: unknown): Promise<TechGroupResult<GroupWithItems>> {
    const parsed = parseTechGroup(body);
    if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

    const input = parsed.value;
    const row = await this.prisma.$transaction(async (tx) => {
      const group = await tx.techGroup.create({
        data: {
          titleAr: input.titleAr,
          titleEn: input.titleEn,
          descriptionAr: input.descriptionAr,
          descriptionEn: input.descriptionEn,
          sortOrder: input.sortOrder,
          items: { create: input.items.map((item, index) => itemRow(item, index)) },
        },
        include: itemsOrder,
      });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "tech.create",
        entity: "TechGroup",
        entityId: group.id,
        detail: { title: group.titleEn, items: group.items.length },
      });
      return group;
    });

    return { ok: true, value: row };
  }

  async update(
    actor: AdminUser,
    id: string,
    body: unknown,
  ): Promise<TechGroupResult<GroupWithItems>> {
    const parsed = parseTechGroupPatch(body);
    if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

    const patch = parsed.value;
    const outcome = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.techGroup.findUnique({ where: { id } });
      if (!existing) return { row: null as GroupWithItems | null, missing: true as const };

      const data: Prisma.TechGroupUpdateInput = {};
      if (patch.titleAr !== undefined) data.titleAr = patch.titleAr;
      if (patch.titleEn !== undefined) data.titleEn = patch.titleEn;
      if (patch.descriptionAr !== undefined) data.descriptionAr = patch.descriptionAr;
      if (patch.descriptionEn !== undefined) data.descriptionEn = patch.descriptionEn;
      if (patch.sortOrder !== undefined) data.sortOrder = patch.sortOrder;

      await tx.techGroup.update({ where: { id }, data });
      if (patch.items !== undefined) {
        await tx.techItem.deleteMany({ where: { groupId: id } });
        if (patch.items.length > 0) {
          await tx.techItem.createMany({
            data: patch.items.map((item, index) => ({ groupId: id, ...itemRow(item, index) })),
          });
        }
      }

      const row = await tx.techGroup.findUniqueOrThrow({ where: { id }, include: itemsOrder });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "tech.update",
        entity: "TechGroup",
        entityId: id,
        detail: { fields: Object.keys(patch) },
      });
      return { row, missing: false as const };
    });

    if (!outcome.row) return { ok: false, status: 404, error: "not_found" };
    return { ok: true, value: outcome.row };
  }

  async remove(actor: AdminUser, id: string): Promise<TechGroupResult<true>> {
    const outcome = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.techGroup.findUnique({ where: { id } });
      if (!existing) return { removed: false as const };

      // Items cascade with the group.
      await tx.techGroup.delete({ where: { id } });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "tech.delete",
        entity: "TechGroup",
        entityId: id,
        detail: { title: existing.titleEn },
      });
      return { removed: true as const };
    });

    if (!outcome.removed) return { ok: false, status: 404, error: "not_found" };
    return { ok: true, value: true };
  }
}

type ParsedItem = {
  readonly name: string;
  readonly nameAr: string | null;
  readonly iconKey: string | null;
  readonly isOther: boolean;
};

function itemRow(item: ParsedItem, index: number) {
  return {
    name: item.name,
    nameAr: item.nameAr,
    iconKey: item.iconKey,
    isOther: item.isOther,
    sortOrder: index,
  };
}
