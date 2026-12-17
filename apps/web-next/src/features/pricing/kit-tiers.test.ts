import { describe, expect, it } from "bun:test";
import kit from "./kit.export.json";
import { kitChecksum, kitTiers } from "./kit-tiers";
import { deliveryDays, planIds, planKitTier, planPrices } from "./prices";

/** The generated module is `as const`, so widen it before comparing figures. */
type Row = {
  slug: string;
  price: number;
  currency: string;
  timelineDays: number;
  pagesMin: number;
  pagesMax: number;
};

const rows: readonly Row[] = kitTiers;

describe("kit pricing", () => {
  it("is generated from the kit export in this folder", () => {
    expect(kitChecksum).toBe(kit.checksum);
    expect(rows).toHaveLength(kit.tiers.length);
  });

  it("carries every kit tier's figures unchanged", () => {
    for (const tier of kit.tiers) {
      const row = rows.find((entry) => entry.slug === tier.slug);
      expect(row).toBeDefined();
      expect(row?.price).toBe(tier.price);
      expect(row?.currency).toBe(tier.currency);
      expect(row?.timelineDays).toBe(tier.timeline_days);
      expect(row?.pagesMin).toBe(tier.pages.min);
      expect(row?.pagesMax).toBe(tier.pages.max);
    }
  });

  it("quotes the kit's price and timeline for every plan", () => {
    for (const plan of planIds) {
      const tier = kit.tiers.find((entry) => entry.slug === planKitTier[plan]);
      expect(tier).toBeDefined();
      if (!tier) return;
      expect(planPrices.EGP[plan]).toBe(tier.price);
      expect(deliveryDays[plan][0]).toBe(tier.timeline_days);
    }
  });

  it("leaves a market without a kit figure unpriced rather than guessing", () => {
    for (const plan of planIds) {
      expect(planPrices.SAR[plan]).toBeNull();
      expect(planPrices.USD[plan]).toBeNull();
    }
  });
});
