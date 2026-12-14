import { describe, expect, test } from "bun:test";

import { planCopyFrom, priceTableFrom, type PlanRow } from "../src/lib/plans-content";
import { planPrices } from "../src/features/pricing/prices";

const row = (overrides: Partial<PlanRow> = {}): PlanRow => ({
  id: "starter",
  status: "PUBLISHED",
  nameEn: "Starter, published",
  nameAr: "البداية، منشورة",
  descriptionEn: "From the dashboard.",
  descriptionAr: "من اللوحة.",
  featuresEn: "One\nTwo",
  featuresAr: "واحد\nاتنين",
  deliveryEn: "5-7 business days",
  deliveryAr: "٥-٧ أيام عمل",
  priceEgp: 12000,
  priceSar: 4200,
  priceUsd: 600,
  ...overrides,
});

describe("plans content", () => {
  test("no records means the prices in code, unchanged", () => {
    expect(priceTableFrom([])).toEqual(planPrices);
  });

  test("a published record's prices replace the code prices in every market", () => {
    const prices = priceTableFrom([row()]);
    expect(prices.EGP.starter).toBe(12000);
    expect(prices.SAR.starter).toBe(4200);
    expect(prices.USD.starter).toBe(600);
    // The plans with no record keep the price in code.
    expect(prices.EGP.mid).toBe(planPrices.EGP.mid);
  });

  test("a zero or missing price never reaches the page", () => {
    const prices = priceTableFrom([row({ priceEgp: 0, priceSar: 0, priceUsd: 0 })]);
    expect(prices.EGP.starter).toBe(planPrices.EGP.starter);
    expect(prices.SAR.starter).toBe(planPrices.SAR.starter);
    expect(prices.USD.starter).toBe(planPrices.USD.starter);
  });

  test("an id the site has no route for is ignored", () => {
    const prices = priceTableFrom([row({ id: "enterprise" })]);
    expect(prices).toEqual(planPrices);
    expect(planCopyFrom([row({ id: "enterprise" })], "en")).toEqual({});
  });

  test("copy renders in the reader's language, features split by line", () => {
    const en = planCopyFrom([row()], "en");
    expect(en.starter?.title).toBe("Starter, published");
    expect(en.starter?.includes).toEqual(["One", "Two"]);
    expect(en.starter?.delivery).toBe("5-7 business days");

    const ar = planCopyFrom([row()], "ar");
    expect(ar.starter?.title).toBe("البداية، منشورة");
    expect(ar.starter?.includes).toEqual(["واحد", "اتنين"]);
  });

  test("a record missing a language falls back to the other one", () => {
    const ar = planCopyFrom([row({ nameAr: "", descriptionAr: "" })], "ar");
    expect(ar.starter?.title).toBe("Starter, published");
    expect(ar.starter?.body).toBe("From the dashboard.");
  });

  test("a record with neither language is skipped, so the code copy stands", () => {
    const copy = planCopyFrom([row({ nameEn: "", nameAr: "" })], "en");
    expect(copy.starter).toBeUndefined();
  });

  test("an empty delivery leaves the code figure in place", () => {
    const copy = planCopyFrom([row({ deliveryEn: "  " })], "en");
    expect(copy.starter?.delivery).toBeNull();
  });
});
