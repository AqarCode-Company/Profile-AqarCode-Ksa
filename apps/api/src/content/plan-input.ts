/**
 * The pricing table as content: what the dashboard may save, and what may be published.
 *
 * Prices are integers in each market's own currency, set per market rather than converted -
 * the same rule the site already follows. A draft may hold any number, including zero; the
 * publish rule is what refuses a plan that would go live without a price.
 */

export const PLAN_IDS = ["starter", "mid", "expanded", "custom"] as const;

export type PlanId = (typeof PLAN_IDS)[number];

export const PLAN_LIMITS = {
  name: 80,
  description: 400,
  features: 1200,
  delivery: 60,
} as const;

export interface PlanDraft {
  readonly nameEn: string;
  readonly nameAr: string;
  readonly descriptionEn: string;
  readonly descriptionAr: string;
  readonly featuresEn: string;
  readonly featuresAr: string;
  readonly deliveryEn: string;
  readonly deliveryAr: string;
  readonly priceEgp: number;
  readonly priceSar: number;
  readonly priceUsd: number;
  readonly sortOrder: number;
}

export type PlanParse =
  { readonly ok: true; readonly value: PlanDraft } | { readonly ok: false; readonly error: string };

const text = (raw: unknown): string => (typeof raw === "string" ? raw.trim() : "");

export function isPlanId(value: string): value is PlanId {
  return (PLAN_IDS as readonly string[]).includes(value);
}

/** Whole units of currency: a price with a fraction of a pound in it is a mistake, not a price. */
function price(raw: unknown): number {
  const value = typeof raw === "number" ? raw : Number.parseInt(text(raw), 10);
  return Number.isFinite(value) && value >= 0 ? Math.trunc(value) : -1;
}

function lines(raw: unknown): string {
  return text(raw)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}

export function parsePlanDraft(raw: unknown): PlanParse {
  const body = (raw ?? {}) as Record<string, unknown>;

  const value: PlanDraft = {
    nameEn: text(body["nameEn"]),
    nameAr: text(body["nameAr"]),
    descriptionEn: text(body["descriptionEn"]),
    descriptionAr: text(body["descriptionAr"]),
    featuresEn: lines(body["featuresEn"]),
    featuresAr: lines(body["featuresAr"]),
    deliveryEn: text(body["deliveryEn"]),
    deliveryAr: text(body["deliveryAr"]),
    priceEgp: price(body["priceEgp"]),
    priceSar: price(body["priceSar"]),
    priceUsd: price(body["priceUsd"]),
    sortOrder: Number.isFinite(Number(body["sortOrder"]))
      ? Math.trunc(Number(body["sortOrder"]))
      : 0,
  };

  const limits: readonly (readonly [keyof typeof PLAN_LIMITS, string])[] = [
    ["name", value.nameEn],
    ["name", value.nameAr],
    ["description", value.descriptionEn],
    ["description", value.descriptionAr],
    ["features", value.featuresEn],
    ["features", value.featuresAr],
    ["delivery", value.deliveryEn],
    ["delivery", value.deliveryAr],
  ];
  for (const [field, content] of limits) {
    if (content.length > PLAN_LIMITS[field]) return { ok: false, error: `${field}_too_long` };
  }

  if (value.priceEgp < 0 || value.priceSar < 0 || value.priceUsd < 0) {
    return { ok: false, error: "price_invalid" };
  }

  return { ok: true, value };
}
