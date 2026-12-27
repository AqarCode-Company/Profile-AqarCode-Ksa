import { describe, expect, test } from "bun:test";
import { currencies, defaultCurrency, isPlanId, planIds } from "../src/features/pricing/prices";

describe("public pricing routes and currencies", () => {
  test("keeps the four plan routes and their order", () => {
    expect([...planIds]).toEqual(["design", "start", "dashboard", "store"]);
    for (const id of planIds) expect(isPlanId(id)).toBe(true);
    for (const id of ["starter", "mid", "expanded", "custom", "unknown"])
      expect(isPlanId(id)).toBe(false);
  });
  test("keeps the currency selector with EGP as the default market", () => {
    expect([...currencies]).toEqual(["EGP", "SAR", "USD"]);
    expect(defaultCurrency).toBe("EGP");
  });
});
