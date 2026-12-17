import { describe, expect, test } from "bun:test";

import { currencies, deliveryDays, planIds, planPrices, priceIn } from "../src/features/pricing/prices";

describe("pricing currencies", () => {
  test("offers the three currencies in a fixed order", () => {
    expect([...currencies]).toEqual(["EGP", "SAR", "USD"]);
  });

  test("pins the Egyptian table to the kit's prices", () => {
    expect(planIds.map((plan) => priceIn(plan, "EGP"))).toEqual([8500, 12900, 34000, 72000]);
  });

  test("leaves the Saudi and dollar markets unpriced until they are set", () => {
    for (const currency of ["SAR", "USD"] as const) {
      for (const plan of planIds) {
        expect(priceIn(plan, currency)).toBeNull();
      }
    }
  });

  test("never quotes a price in a market that has none", () => {
    for (const currency of currencies) {
      for (const plan of planIds) {
        expect(priceIn(plan, currency)).toBe(planPrices[currency][plan]);
      }
    }
  });

  test("keeps the tiers in ascending order and each timeline from the kit", () => {
    const amounts = planIds.map((plan) => priceIn(plan, "EGP") ?? 0);
    expect(amounts).toEqual([...amounts].sort((a, b) => a - b));
    expect(planIds.map((plan) => deliveryDays[plan][0])).toEqual([10, 14, 28, 45]);
  });
});
