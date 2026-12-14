import type { AdminRole } from "./admin";

/**
 * The rules that decide whether a price may go live, shared by the API and the dashboard.
 *
 * One copy on purpose: the API refuses a publish the rule rejects, and the dashboard refuses the
 * same publish and shows why, so the two can never drift apart and let an unapproved figure
 * through the screen the API does not cover.
 */

/** The plan ids the site has routes for. */
export const PLAN_IDS = ["starter", "mid", "expanded", "custom"] as const;

export type PlanId = (typeof PLAN_IDS)[number];

export function isPlanId(value: string): value is PlanId {
  return (PLAN_IDS as readonly string[]).includes(value);
}

/** The fields the rule reads. A Prisma row satisfies this as it stands. */
export type PlanPriceFields = {
  readonly nameEn: string;
  readonly nameAr: string;
  readonly descriptionEn: string;
  readonly descriptionAr: string;
  readonly featuresEn: string;
  readonly featuresAr: string;
  readonly priceEgp: number;
  readonly priceSar: number;
  readonly priceUsd: number;
  readonly approvedPrices: string | null;
};

/** The price triplet as one string, so a change is one comparison. */
export function priceSnapshot(
  row: Pick<PlanPriceFields, "priceEgp" | "priceSar" | "priceUsd">,
): string {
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
export function planPublishBlockers(row: PlanPriceFields, actorRole: AdminRole): string | null {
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
export function planSaveWithdrawal(
  row: PlanPriceFields & { readonly status: string },
): string | null {
  return row.status === "PUBLISHED" ? planPublishBlockers(row, "EDITOR") : null;
}
