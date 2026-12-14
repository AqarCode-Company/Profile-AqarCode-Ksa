import { Injectable } from "@nestjs/common";
import type { AdminUser } from "@prisma/client";

import { AuthService } from "../admin/auth.service";
import { PrismaService } from "../prisma/prisma.service";
import { parsePlanDraft, type PlanDraft } from "./plan-input";
import type { ContentResult } from "./content.service";

type PlanRow = {
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  featuresEn: string;
  featuresAr: string;
  priceEgp: number;
  priceSar: number;
  priceUsd: number;
  approvedPrices: string | null;
};

/** The price triplet as one string, so a change is one comparison. */
export function priceSnapshot(row: Pick<PlanRow, "priceEgp" | "priceSar" | "priceUsd">): string {
  return `${row.priceEgp},${row.priceSar},${row.priceUsd}`;
}

/**
 * What stops a plan from being published, or null when nothing does.
 *
 * Two rules, and the second is the one that matters: both languages complete, and any price the
 * owner has not approved cannot go live on an editor's authority. The approval is a recorded
 * snapshot of the price triplet - not a flag someone ticks - so editing a price after approval
 * makes the record unapproved again by construction.
 */
export function planPublishBlockers(row: PlanRow, actorRole: "OWNER" | "EDITOR"): string | null {
  const pairs: readonly (readonly [string, string, string])[] = [
    ["name", row.nameEn, row.nameAr],
    ["description", row.descriptionEn, row.descriptionAr],
    ["features", row.featuresEn, row.featuresAr],
  ];
  for (const [field, en, ar] of pairs) {
    if (!en.trim() || !ar.trim()) return `${field}_required`;
  }

  if (row.priceEgp <= 0 || row.priceSar <= 0 || row.priceUsd <= 0) return "price_required";

  const approved = row.approvedPrices?.trim();
  const current = priceSnapshot(row);
  if (actorRole !== "OWNER" && approved !== current) return "owner_approval_required";

  return null;
}

/**
 * Why a save has to take a published record out of published, or null when it may stay.
 *
 * The editor's rules are the test: if an editor could not publish the record as it now stands,
 * a published record may not stay published as it now stands either.
 */
export function planSaveWithdrawal(row: PlanRow & { status: string }): string | null {
  return row.status === "PUBLISHED" ? planPublishBlockers(row, "EDITOR") : null;
}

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
