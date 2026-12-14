import { Injectable } from "@nestjs/common";
import type { AdminUser } from "@prisma/client";
import { planPublishBlockers, planSaveWithdrawal, priceSnapshot } from "@ms-realestate/contracts";

import { AuthService } from "../admin/auth.service";
import { PrismaService } from "../prisma/prisma.service";
import { parsePlanDraft, type PlanDraft } from "./plan-input";
import type { ContentResult } from "./content.service";

/**
 * The pricing table as content.
 *
 * Same shape as the services catalogue, with one addition: publishing a price needs the owner.
 * An owner's publish records the approved snapshot in the same transaction as the status change,
 * so an editor can later publish copy edits without re-asking, as long as the prices stay put.
 */
@Injectable()
export class PlansService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: AuthService,
  ) {}

  async listPublished() {
    return this.prisma.planCopy.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
  }

  async listForDashboard() {
    return this.prisma.planCopy.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
  }

  async saveDraft(actor: AdminUser, id: string, body: unknown): Promise<ContentResult<unknown>> {
    const parsed = parsePlanDraft(body);
    if (!parsed.ok) return { ok: false, status: 400, error: parsed.error };

    const row = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.planCopy.upsert({
        where: { id },
        create: { id, ...draftData(parsed.value) },
        update: draftData(parsed.value),
      });

      // A save that would leave a published record unpublishable takes it out of published in
      // the same transaction. An editor changing a price, or clearing a language, therefore
      // cannot put it on the site: the plan falls back to the copy and prices in code until an
      // owner publishes again. Without this, the price gate would only hold at publish time and
      // an edit would walk straight past it.
      const blocker = planSaveWithdrawal(saved);
      const row = blocker
        ? await tx.planCopy.update({
            where: { id },
            data: { status: "DRAFT", publishedAt: null },
          })
        : saved;

      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: blocker ? "plan.withdraw" : "plan.draft",
        entity: "PlanCopy",
        entityId: id,
        detail: blocker
          ? { reason: blocker, prices: priceSnapshot(row) }
          : { status: row.status, prices: priceSnapshot(row) },
      });
      return row;
    });

    return { ok: true, value: row };
  }

  async publish(actor: AdminUser, id: string): Promise<ContentResult<unknown>> {
    const existing = await this.prisma.planCopy.findUnique({ where: { id } });
    if (!existing) return { ok: false, status: 404, error: "not_found" };

    const blocker = planPublishBlockers(existing, actor.role);
    if (blocker)
      return {
        ok: false,
        status: blocker === "owner_approval_required" ? 403 : 400,
        error: blocker,
      };

    const row = await this.prisma.$transaction(async (tx) => {
      const published = await tx.planCopy.update({
        where: { id },
        data: {
          status: "PUBLISHED",
          publishedAt: new Date(),
          // An owner's publish is the approval, recorded with the exact prices approved.
          ...(actor.role === "OWNER"
            ? {
                approvedPrices: priceSnapshot(existing),
                approvedAt: new Date(),
                approvedById: actor.id,
              }
            : {}),
        },
      });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "plan.publish",
        entity: "PlanCopy",
        entityId: id,
        detail: {
          prices: priceSnapshot(published),
          approvedBy: actor.role === "OWNER" ? actor.id : (published.approvedById ?? null),
        },
      });
      return published;
    });

    return { ok: true, value: row };
  }

  async unpublish(actor: AdminUser, id: string): Promise<ContentResult<unknown>> {
    const existing = await this.prisma.planCopy.findUnique({ where: { id } });
    if (!existing) return { ok: false, status: 404, error: "not_found" };

    const row = await this.prisma.$transaction(async (tx) => {
      const draft = await tx.planCopy.update({
        where: { id },
        data: { status: "DRAFT", publishedAt: null },
      });
      await this.auth.recordAuditStrict(tx, {
        adminUserId: actor.id,
        action: "plan.unpublish",
        entity: "PlanCopy",
        entityId: id,
        detail: { previousPublishedAt: existing.publishedAt?.toISOString() ?? null },
      });
      return draft;
    });

    return { ok: true, value: row };
  }
}

function draftData(value: PlanDraft) {
  return {
    nameEn: value.nameEn,
    nameAr: value.nameAr,
    descriptionEn: value.descriptionEn,
    descriptionAr: value.descriptionAr,
    featuresEn: value.featuresEn,
    featuresAr: value.featuresAr,
    deliveryEn: value.deliveryEn,
    deliveryAr: value.deliveryAr,
    priceEgp: value.priceEgp,
    priceSar: value.priceSar,
    priceUsd: value.priceUsd,
    sortOrder: value.sortOrder,
  };
}
