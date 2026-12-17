export const planIds = ["design", "start", "dashboard", "store"] as const;
export type PlanId = (typeof planIds)[number];
export const currencies = ["EGP", "SAR", "USD"] as const;
export type Currency = (typeof currencies)[number];
export const defaultCurrency: Currency = "EGP";

export function isPlanId(value: string): value is PlanId {
  return (planIds as readonly string[]).includes(value);
}
