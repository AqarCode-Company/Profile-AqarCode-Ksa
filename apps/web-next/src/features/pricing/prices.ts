import { kitTiers, type KitTier } from "./kit-tiers";

export const planIds = ["starter", "mid", "expanded", "custom"] as const;
export type PlanId = (typeof planIds)[number];

export const currencies = ["EGP", "SAR", "USD"] as const;
export type Currency = (typeof currencies)[number];

export const defaultCurrency: Currency = "EGP";

/** The kit tier a site plan is sold at, where the kit tier covers the same scope. */
export const planKitTier: Partial<Record<PlanId, string>> = {
  starter: "t1-start",
};

/** One kit tier by slug. Throws in development if the slug is not in the generated file. */
export function kitTier(slug: string): KitTier {
  const tier = kitTiers.find((entry) => entry.slug === slug);
  if (!tier) throw new Error(`Unknown kit tier: ${slug}`);
  return tier;
}

/** The kit's Egyptian price for a plan, or null when the plan is not sold at a kit tier. */
export function kitPriceEgp(plan: PlanId): number | null {
  const slug = planKitTier[plan];
  return slug ? kitTier(slug).price : null;
}

/**
 * The price table, set per market rather than converted between currencies: the Egyptian
 * figure is what the studio charges in Egypt, the Saudi figure what it charges in Saudi
 * Arabia, and the dollar figure what it charges everywhere else.
 *
 * The Egyptian figure of a plan sold at a kit tier is read from the website delivery kit
 * (see kit-tiers.ts, generated from kit.export.json), so the site cannot quote a number the
 * kit does not hold. The kit carries Egyptian prices only, so the Saudi and dollar figures
 * are still kept here and still need setting per market.
 */
export const planPrices: Readonly<Record<Currency, Readonly<Record<PlanId, number>>>> = {
  EGP: {
    starter: kitPriceEgp("starter") ?? 10000,
    mid: 20000,
    expanded: 40000,
    custom: 75000,
  },
  SAR: { starter: 3500, mid: 7500, expanded: 15000, custom: 25000 },
  USD: { starter: 500, mid: 1000, expanded: 2000, custom: 3500 },
};

/** What a plan costs in one currency. */
export function priceIn(plan: PlanId, currency: Currency): number {
  return planPrices[currency][plan];
}

/**
 * How long each plan takes, in business days, counted from the moment scope, content and
 * access are confirmed. A plan sold at a kit tier takes the kit's timeline; the custom plan
 * is a single "from" figure because its first release is agreed per project.
 */
export const deliveryDays: Readonly<Record<PlanId, readonly [number, number?]>> = {
  starter: [kitTier("t1-start").timelineDays],
  mid: [8, 12],
  expanded: [15, 20],
  custom: [25],
};

/** Whether a value is one of the four plans the site has routes for. */
export function isPlanId(value: string): value is PlanId {
  return (planIds as readonly string[]).includes(value);
}
