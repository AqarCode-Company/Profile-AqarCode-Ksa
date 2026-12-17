import { kitTiers, type KitTier } from "./kit-tiers";

/**
 * The four tiers the studio sells, named as the delivery kit names them. The site has one
 * price list and it is the kit's: tiers/<slug>/tier.json generates kit.export.json, which
 * generates kit-tiers.ts, which this module reads. Nothing here restates a number.
 */
export const planIds = ["design", "start", "dashboard", "store"] as const;
export type PlanId = (typeof planIds)[number];

/** The kit tier each plan is sold at. */
export const planKitTier: Readonly<Record<PlanId, string>> = {
  design: "t0-design",
  start: "t1-start",
  dashboard: "t2-dashboard",
  store: "t3-store",
};

export const currencies = ["EGP", "SAR", "USD"] as const;
export type Currency = (typeof currencies)[number];

export const defaultCurrency: Currency = "EGP";

/** One kit tier by slug. Throws when the generated file does not carry it. */
export function kitTier(slug: string): KitTier {
  const tier = kitTiers.find((entry) => entry.slug === slug);
  if (!tier) throw new Error(`Unknown kit tier: ${slug}`);
  return tier;
}

/** The kit's price for a plan, in the currency the kit prices in. */
export function planPrice(plan: PlanId): number {
  return kitTier(planKitTier[plan]).price;
}

/**
 * Prices per market. The kit prices in Egyptian pounds and nothing else, so the Egyptian
 * figure is the kit's and the other two are null: a market without a figure shows "quoted per
 * market at the proposal stage" instead of a number. A published plan row in the dashboard can
 * still fill either of them, and then that figure is what the page shows.
 */
export const planPrices: Readonly<Record<Currency, Readonly<Record<PlanId, number | null>>>> = {
  EGP: {
    design: planPrice("design"),
    start: planPrice("start"),
    dashboard: planPrice("dashboard"),
    store: planPrice("store"),
  },
  SAR: { design: null, start: null, dashboard: null, store: null },
  USD: { design: null, start: null, dashboard: null, store: null },
};

/** What a plan costs in one currency, or null when that market has no figure yet. */
export function priceIn(plan: PlanId, currency: Currency): number | null {
  return planPrices[currency][plan];
}

/** How long each plan takes, in business days, from the kit's timeline. */
export const deliveryDays: Readonly<Record<PlanId, readonly [number]>> = {
  design: [kitTier("t0-design").timelineDays],
  start: [kitTier("t1-start").timelineDays],
  dashboard: [kitTier("t2-dashboard").timelineDays],
  store: [kitTier("t3-store").timelineDays],
};

/** Whether a value is one of the four tiers the site has routes for. */
export function isPlanId(value: string): value is PlanId {
  return (planIds as readonly string[]).includes(value);
}
