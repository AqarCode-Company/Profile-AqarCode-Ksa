"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { AdminUser, Prisma } from "@prisma/client";
import {
  isPlanId,
  planPublishBlockers,
  planSaveWithdrawal,
  priceSnapshot,
  type PlanId,
} from "@ms-realestate/contracts";

import { getCurrentAdmin } from "@/lib/admin-session";
import { can } from "@ms-realestate/contracts";
import { prisma } from "@/lib/prisma";

/**
 * The dashboard side of the pricing table.
 *
 * Every rule here comes from packages/contracts, the same module the API enforces, so the screen
 * cannot offer a publish the API would refuse or refuse one it would allow. The publish writes its
 * audit row inside the transaction that flips the status: a publish without a record of who did it
 * is not a publish this screen is allowed to make.
 */

export interface PlanFormState {
  error?: string;
  notice?: string;
}

const text = (formData: FormData, key: string): string => String(formData.get(key) ?? "").trim();

const whole = (formData: FormData, key: string): number => {
  const value = Number(text(formData, key));
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.trunc(value));
};

/** What to tell the person looking at the screen, in their words rather than the rule's name. */
function explain(blocker: string): string {
  switch (blocker) {
    case "name_required":
      return "Both languages need a plan name.";
    case "description_required":
      return "Both languages need a description.";
    case "features_required":
      return "Both languages need at least one included item.";
    case "price_required":
      return "All three prices must be above zero before this can go live.";
    case "owner_approval_required":
      return "Only the owner can publish a price change. The prices here differ from the ones an owner last approved.";
    default:
      return "This plan cannot be published yet.";
  }
}

async function editor(locale: string): Promise<AdminUser | null> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect(`/${locale}/admin/login`);
  return can(admin.role, "content:update") ? admin : null;
}

function refresh(locale: string, plan: PlanId): void {
  revalidatePath(`/${locale}/admin/plans`);
  revalidatePath(`/${locale}/admin/plans/${plan}`);
}

export async function savePlan(
  locale: string,
  plan: string,
  _previous: PlanFormState,
  formData: FormData,
): Promise<PlanFormState> {
  const admin = await editor(locale);
  if (!admin) return { error: "Your role cannot change plans." };
  if (!isPlanId(plan)) return { error: "Unknown plan." };

  const data = {
    nameEn: text(formData, "nameEn"),
    nameAr: text(formData, "nameAr"),
    descriptionEn: text(formData, "descriptionEn"),
    descriptionAr: text(formData, "descriptionAr"),
    featuresEn: text(formData, "featuresEn"),
    featuresAr: text(formData, "featuresAr"),
    deliveryEn: text(formData, "deliveryEn"),
    deliveryAr: text(formData, "deliveryAr"),
    priceEgp: whole(formData, "priceEgp"),
    priceSar: whole(formData, "priceSar"),
    priceUsd: whole(formData, "priceUsd"),
    sortOrder: whole(formData, "sortOrder"),
  };

  const withdrawn = await prisma.$transaction(async (tx) => {
    const saved = await tx.planCopy.upsert({
      where: { id: plan },
      create: { id: plan, ...data },
      update: data,
    });

    // A save that leaves a published record unpublishable takes it out of published here, in the
    // same transaction, so the site cannot render a price the owner has not approved.
    const blocker = planSaveWithdrawal(saved);
    const row = blocker
      ? await tx.planCopy.update({
          where: { id: plan },
          data: { status: "DRAFT", publishedAt: null },
        })
      : saved;

    await tx.auditLog.create({
      data: {
        adminUser: { connect: { id: admin.id } },
        action: blocker ? "plan.withdraw" : "plan.draft",
        entity: "PlanCopy",
        entityId: plan,
        detail: blocker
          ? { reason: blocker, prices: priceSnapshot(row) }
          : { status: row.status, prices: priceSnapshot(row) },
      },
    });

    return blocker;
  });

  refresh(locale, plan);
  return {
    notice: withdrawn
      ? `Saved as a draft. It came off the site because ${explain(withdrawn).toLowerCase()}`
      : "Draft saved.",
  };
}

export async function publishPlan(
  locale: string,
  plan: string,
  _previous: PlanFormState,
  _formData: FormData,
): Promise<PlanFormState> {
  const admin = await editor(locale);
  if (!admin) return { error: "Your role cannot publish plans." };
  if (!isPlanId(plan)) return { error: "Unknown plan." };

  const existing = await prisma.planCopy.findUnique({ where: { id: plan } });
  if (!existing) return { error: "Save the plan once before publishing it." };

  const blocker = planPublishBlockers(existing, admin.role);
  if (blocker) return { error: explain(blocker) };

  const approved = priceSnapshot(existing);
  await prisma.$transaction(async (tx) => {
    await tx.planCopy.update({
      where: { id: plan },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        ...(admin.role === "OWNER"
          ? { approvedPrices: approved, approvedAt: new Date(), approvedById: admin.id }
          : {}),
      },
    });
    await tx.auditLog.create({
      data: {
        adminUser: { connect: { id: admin.id } },
        action: "plan.publish",
        entity: "PlanCopy",
        entityId: plan,
        detail: { prices: approved, approvedBy: admin.role === "OWNER" ? admin.id : null },
      } satisfies Prisma.AuditLogCreateInput,
    });
  });

  refresh(locale, plan);
  return { notice: "Published. The site now reads this plan." };
}

export async function unpublishPlan(
  locale: string,
  plan: string,
  _previous: PlanFormState,
  _formData: FormData,
): Promise<PlanFormState> {
  const admin = await editor(locale);
  if (!admin) return { error: "Your role cannot unpublish plans." };
  if (!isPlanId(plan)) return { error: "Unknown plan." };

  const existing = await prisma.planCopy.findUnique({ where: { id: plan } });
  if (!existing) return { error: "There is no record to unpublish." };

  await prisma.$transaction(async (tx) => {
    await tx.planCopy.update({ where: { id: plan }, data: { status: "DRAFT", publishedAt: null } });
    await tx.auditLog.create({
      data: {
        adminUser: { connect: { id: admin.id } },
        action: "plan.unpublish",
        entity: "PlanCopy",
        entityId: plan,
        detail: { previousPublishedAt: existing.publishedAt?.toISOString() ?? null },
      },
    });
  });

  refresh(locale, plan);
  return { notice: "Unpublished. The site falls back to the price and copy in code." };
}
