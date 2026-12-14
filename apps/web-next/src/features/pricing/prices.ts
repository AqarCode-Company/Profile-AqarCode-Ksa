export const planIds = ["starter", "mid", "expanded", "custom"] as const;
export type PlanId = (typeof planIds)[number];

export const currencies = ["EGP", "SAR", "USD"] as const;
export type Currency = (typeof currencies)[number];

export const defaultCurrency: Currency = "EGP";

/**
 * The price table, set per market rather than converted between currencies: the Egyptian
 * figure is what the studio charges in Egypt, the Saudi figure what it charges in Saudi
 * Arabia, and the dollar figure what it charges everywhere else. Changing a price is one
 * edit in this table and nothing else moves.
 */
export const planPrices: Readonly<Record<Currency, Readonly<Record<PlanId, number>>>> = {
  EGP: { starter: 10000, mid: 20000, expanded: 40000, custom: 75000 },
  SAR: { starter: 3500, mid: 7500, expanded: 15000, custom: 25000 },
  USD: { starter: 500, mid: 1000, expanded: 2000, custom: 3500 },
};

/** What a plan costs in one currency. */
export function priceIn(plan: PlanId, currency: Currency): number {
  return planPrices[currency][plan];
}

/**
 * How long each plan takes, in business days, counted from the moment scope, content and
 * access are confirmed. The custom plan is a single "from" figure because its first release
 * is agreed per project.
 */
export const deliveryDays: Readonly<Record<PlanId, readonly [number, number?]>> = {
  starter: [5, 7],
  mid: [8, 12],
  expanded: [15, 20],
  custom: [25],
};

/** Whether a value is one of the four plans the site has routes for. */
export function isPlanId(value: string): value is PlanId {
  return (planIds as readonly string[]).includes(value);
}
