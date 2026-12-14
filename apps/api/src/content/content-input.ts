/**
 * The services catalogue as content: what the dashboard may save, and what may be published.
 *
 * A draft is allowed to be incomplete - that is what a draft is for. Publishing is not: the
 * completeness rule lives in `publishBlockers` in the service, and this parser only refuses
 * input that is malformed or too long to be a service at all.
 */

export const SERVICE_IDS = [
  "business-websites",
  "property-search",
  "booking-hospitality",
  "brokerage-operations",
  "dashboards-smart-buildings",
  "performance-rescue",
  "fractional-technical-leadership",
] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];

/** Field limits, generous enough for the longest current entry and short enough to catch a paste. */
export const LIMITS = {
  title: 120,
  description: 400,
  audience: 400,
  process: 1200,
  deliverables: 1200,
} as const;

export interface ServiceDraft {
  readonly titleEn: string;
  readonly titleAr: string;
  readonly descriptionEn: string;
  readonly descriptionAr: string;
  readonly audienceEn: string;
  readonly audienceAr: string;
  readonly processEn: string;
  readonly processAr: string;
  readonly deliverablesEn: string;
  readonly deliverablesAr: string;
  readonly sortOrder: number;
}

export type DraftParse =
  | { readonly ok: true; readonly value: ServiceDraft }
  | { readonly ok: false; readonly error: string };

const text = (raw: unknown): string => (typeof raw === "string" ? raw.trim() : "");

export function isServiceId(value: string): value is ServiceId {
  return (SERVICE_IDS as readonly string[]).includes(value);
}

/**
 * Normalizes one line-per-item fields: `process` and `deliverables` are lists in the site,
 * stored as newline-separated text, so a stray blank line or a trailing newline cannot become
 * an empty list item on the page.
 */
function lines(raw: unknown): string {
  return text(raw)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}

export function parseServiceDraft(raw: unknown): DraftParse {
  const body = (raw ?? {}) as Record<string, unknown>;

  const value: ServiceDraft = {
    titleEn: text(body["titleEn"]),
    titleAr: text(body["titleAr"]),
    descriptionEn: text(body["descriptionEn"]),
    descriptionAr: text(body["descriptionAr"]),
    audienceEn: text(body["audienceEn"]),
    audienceAr: text(body["audienceAr"]),
    processEn: lines(body["processEn"]),
    processAr: lines(body["processAr"]),
    deliverablesEn: lines(body["deliverablesEn"]),
    deliverablesAr: lines(body["deliverablesAr"]),
    sortOrder: Number.isFinite(Number(body["sortOrder"]))
      ? Math.trunc(Number(body["sortOrder"]))
      : 0,
  };

  const limits: readonly (readonly [keyof typeof LIMITS, string])[] = [
    ["title", value.titleEn],
    ["title", value.titleAr],
    ["description", value.descriptionEn],
    ["description", value.descriptionAr],
    ["audience", value.audienceEn],
    ["audience", value.audienceAr],
    ["process", value.processEn],
    ["process", value.processAr],
    ["deliverables", value.deliverablesEn],
    ["deliverables", value.deliverablesAr],
  ];

  for (const [field, content] of limits) {
    if (content.length > LIMITS[field]) return { ok: false, error: `${field}_too_long` };
  }

  return { ok: true, value };
}
