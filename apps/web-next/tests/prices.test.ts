import { describe, expect, test } from "bun:test";

import { currencies, planIds, planPrices, priceIn } from "../src/features/pricing/prices";

describe("pricing currencies", () => {
  test("offers the three currencies in a fixed order", () => {
    expect([...currencies]).toEqual(["EGP", "SAR", "USD"]);
  });

  test("pins the approved price table in every market", () => {
    expect({
      starter: currencies.map((currency) => priceIn("starter", currency)),
      mid: currencies.map((currency) => priceIn("mid", currency)),
      expanded: currencies.map((currency) => priceIn("expanded", currency)),
      custom: currencies.map((currency) => priceIn("custom", currency)),
    }).toEqual({
      starter: [10000, 3500, 500],
      mid: [20000, 7500, 1000],
      expanded: [40000, 15000, 2000],
      custom: [75000, 25000, 3500],
    });
  });

  test("sets each price per market instead of converting", () => {
    for (const currency of currencies) {
      expect(priceIn("starter", currency)).toBe(planPrices[currency].starter);
    }
    // A converted figure would keep the ratios of the Egyptian table; these do not.
    const ratio = priceIn("custom", "EGP") / priceIn("starter", "EGP");
    expect(priceIn("custom", "USD") / priceIn("starter", "USD")).not.toBeCloseTo(ratio, 2);
  });

  test("keeps every plan cheaper in turn and above the previous one in its own currency", () => {
    for (const currency of currencies) {
      const amounts = planIds.map((plan) => priceIn(plan, currency));
      const sorted = [...amounts].sort((a, b) => a - b);
      expect(amounts).toEqual(sorted);
    }
  });
});
