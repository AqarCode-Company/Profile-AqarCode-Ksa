import { isPlanId, planIds, type Currency, type PlanId } from "./prices";

export type PublicPlan = {
  id: PlanId;
  nameEn: string;
  nameAr: string;
  priceEgp: number;
  deliveryDays: number;
  includesEn: string[];
  includesAr: string[];
};
export type PlanPriceTable = Readonly<Record<Currency, Readonly<Record<PlanId, number | null>>>>;
export type PlanContent = {
  readonly prices: PlanPriceTable;
  readonly copy: Readonly<Record<PlanId, { title: string; includes: readonly string[]; deliveryDays: number }>>;
};

const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown, max: number): value is string =>
  typeof value === "string" && value.trim().length > 0 && value.length <= max;
const integer = (value: unknown, max: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= max;
const list = (value: unknown): value is string[] =>
  Array.isArray(value) && value.length >= 1 && value.length <= 12 && value.every((item) => text(item, 260));

/** Reject the whole snapshot on drift; mixing old or partial prices would misquote a plan. */
export function decodePricingCatalogue(payload: unknown): Record<PlanId, PublicPlan> {
  if (!object(payload) || payload["version"] !== 1 || !Array.isArray(payload["plans"]) || payload["plans"].length !== planIds.length) {
    throw new Error("Invalid website pricing catalogue version or row count.");
  }
  const plans = new Map<PlanId, PublicPlan>();
  for (const row of payload["plans"] as unknown[]) {
    if (!object(row)) throw new Error("Invalid website pricing row.");
    const { id, nameEn, nameAr, priceEgp, deliveryDays, includesEn, includesAr } = row;
    if (Object.keys(row).length !== 7 || typeof id !== "string" || !isPlanId(id) || plans.has(id) ||
      !text(nameEn, 120) || !text(nameAr, 120) || !integer(priceEgp, 100000000) ||
      !integer(deliveryDays, 365) || !list(includesEn) || !list(includesAr)) {
      throw new Error("Invalid website pricing row.");
    }
    plans.set(id, { id, nameEn, nameAr, priceEgp, deliveryDays, includesEn, includesAr });
  }
  return { design: plans.get("design")!, start: plans.get("start")!, dashboard: plans.get("dashboard")!, store: plans.get("store")! };
}

export function planContentFrom(rows: Record<PlanId, PublicPlan>, locale: "ar" | "en"): PlanContent {
  const arabic = locale === "ar";
  const local = (id: PlanId) => ({
    title: arabic ? rows[id].nameAr : rows[id].nameEn,
    includes: arabic ? rows[id].includesAr : rows[id].includesEn,
    deliveryDays: rows[id].deliveryDays,
  });
  return {
    prices: {
      EGP: { design: rows.design.priceEgp, start: rows.start.priceEgp, dashboard: rows.dashboard.priceEgp, store: rows.store.priceEgp },
      SAR: { design: null, start: null, dashboard: null, store: null },
      USD: { design: null, start: null, dashboard: null, store: null },
    },
    copy: { design: local("design"), start: local("start"), dashboard: local("dashboard"), store: local("store") },
  };
}
