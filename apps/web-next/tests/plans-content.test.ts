import { describe, expect, test } from "bun:test";
import { decodePricingCatalogue, planContentFrom } from "../src/features/pricing/pricing-contract";
import { planIds } from "../src/features/pricing/prices";

function catalogue() {
  return {
    version: 1,
    plans: planIds.map((id, index) => ({
      id,
      nameEn: `Plan ${id}`,
      nameAr: `باقة ${id}`,
      priceEgp: 11111 + index,
      deliveryDays: 10 + index,
      includesEn: ["Included item"],
      includesAr: ["بند مشمول"],
    })),
  };
}

describe("CRM pricing contract (v1)", () => {
  test("both locales get the published values, not hardcoded numbers", () => {
    const live = catalogue();
    live.plans[1]!.priceEgp = 59123;
    live.plans[1]!.deliveryDays = 19;
    live.plans[1]!.nameAr = "موقع تجريبي";
    live.plans[1]!.includesAr = ["اختبار للنشر"];
    const rows = decodePricingCatalogue(live);
    const ar = planContentFrom(rows, "ar");
    const en = planContentFrom(rows, "en");
    expect(ar.prices.EGP.start).toBe(59123);
    expect(en.prices.EGP.start).toBe(59123);
    expect(ar.copy.start).toEqual({
      title: "موقع تجريبي",
      deliveryDays: 19,
      includes: ["اختبار للنشر"],
    });
    expect(en.copy.start).toEqual({
      title: "Plan start",
      deliveryDays: 19,
      includes: ["Included item"],
    });
    for (const plan of planIds) {
      expect(ar.prices.SAR[plan]).toBeNull();
      expect(en.prices.USD[plan]).toBeNull();
    }
  });

  test("fails closed on incompatible envelopes, missing/duplicate rows, or another currency", () => {
    const original = catalogue();
    expect(() => decodePricingCatalogue({ ...original, version: 2 })).toThrow();
    expect(() => decodePricingCatalogue({ ...original, plans: original.plans.slice(1) })).toThrow();
    expect(() =>
      decodePricingCatalogue({
        ...original,
        plans: [original.plans[1], ...original.plans.slice(1)],
      }),
    ).toThrow();
    for (const bad of [
      { priceEgp: 0 },
      { priceEgp: "59123" },
      { priceEgp: 1.5 },
      { deliveryDays: 0 },
      { id: "starter" },
      { nameAr: " " },
      { includesEn: [] },
      { priceSar: 100 },
      { priceUsd: 10 },
      { actorUid: "private" },
    ]) {
      expect(() =>
        decodePricingCatalogue({
          ...original,
          plans: [{ ...original.plans[0], ...bad }, ...original.plans.slice(1)],
        }),
      ).toThrow();
    }
  });
});

describe("published add-ons", () => {
  test("uses published unit suffix and says when a price is unquoted", async () => {
    const { decodePricingAddons } = await import("../src/features/pricing/pricing-contract");
    const addon = {
      id: "addon:social-monthly",
      nameAr: "سوشيال",
      nameEn: "Social",
      unit: "per_month",
      unitSuffixAr: "شهريًا",
      unitSuffixEn: "per month",
      includesAr: ["تقارير"],
      includesEn: [],
      priceEgp: null,
    };
    const payload = { ...catalogue(), addons: [addon] };
    const plans = decodePricingCatalogue(payload);
    expect(planContentFrom(plans, "en", decodePricingAddons(payload)).addons[0]).toMatchObject({
      suffix: "per month",
      priceEgp: null,
      includesLang: "ar",
    });
    expect(
      planContentFrom(
        plans,
        "ar",
        decodePricingAddons({ ...payload, addons: [{ ...addon, priceEgp: 15000 }] }),
      ).addons[0],
    ).toMatchObject({ suffix: "شهريًا", priceEgp: 15000 });
    expect(() =>
      decodePricingAddons({ ...payload, addons: [{ ...addon, floorEgp: 8000 }] }),
    ).toThrow();
  });
});
