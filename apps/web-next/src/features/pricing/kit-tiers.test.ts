import { describe, expect, it } from "bun:test";
import kit from "./kit.export.json";
import { kitChecksum, kitTiers } from "./kit-tiers";
import { deliveryDays, planKitTier, planPrices } from "./prices";

describe("kit pricing", () => {
  it("is generated from the kit export in this folder", () => {
    expect(kitChecksum).toBe(kit.checksum);
    expect(kitTiers).toHaveLength(kit.tiers.length);
  });

  it("carries every kit tier's figures unchanged", () => {
    for (const tier of kit.tiers) {
      const row = kitTiers.find((entry) => entry.slug === tier.slug);
      expect(row).toBeDefined();
      expect(row?.price).toBe(tier.price);
      expect(row?.currency).toBe(tier.currency);
      expect(row?.timelineDays).toBe(tier.timeline_days);
      expect(row?.pagesMin).toBe(tier.pages.min);
      expect(row?.pagesMax).toBe(tier.pages.max);
    }
  });

  it("quotes the kit's Egyptian price and timeline for every plan sold at a kit tier", () => {
    for (const [plan, slug] of Object.entries(planKitTier)) {
      const tier = kit.tiers.find((entry) => entry.slug === slug);
      expect(tier).toBeDefined();
      const id = plan as keyof typeof planPrices.EGP;
      expect(planPrices.EGP[id]).toBe(tier?.price as number);
      expect(deliveryDays[id][0]).toBe(tier?.timeline_days as number);
    }
  });
});
