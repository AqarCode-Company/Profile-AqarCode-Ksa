export const planIds = ["starter", "mid", "expanded", "custom"] as const;
export type PlanId = (typeof planIds)[number];

export const startingPricesSar: Readonly<Record<PlanId, number>> = {
  starter: 8000,
  mid: 15000,
  expanded: 30000,
  custom: 50000,
};

export const deliveryDays: Readonly<Partial<Record<PlanId, readonly [number, number]>>> = {};
