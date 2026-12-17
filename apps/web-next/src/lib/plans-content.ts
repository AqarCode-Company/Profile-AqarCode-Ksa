import { cache } from "react";

import {
  currencies,
  isPlanId,
  planPrices,
  type Currency,
  type PlanId,
} from "@/features/pricing/prices";
import type { Locale } from "@/i18n/locales";

import { prisma } from "./prisma";
import { getContentPreview } from "./content-preview";

/**
 * The pricing table reads published records from the dashboard, and falls back to the prices and
 * copy in code for anything not published there.
 *
 * The fallback is the point, exactly as it is for the services catalogue: the site has to keep
 * working as it does today if nobody ever opens the dashboard, and a database that cannot be read
 * is the same as no records at all - never an error page. A price only comes from a record when it
 * is a positive number, so a half-filled row can never put a zero on the page.
 */

export type PlanRow = {
  id: string;
  status: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  featuresEn: string;
  featuresAr: string;
  deliveryEn: string;
  deliveryAr: string;
  priceEgp: number;
  priceSar: number;
  priceUsd: number;
};

/** Prices per market, in the same shape as the table in code. */
export type PlanPriceTable = Readonly<Record<Currency, Readonly<Record<PlanId, number | null>>>>;

/** One plan as the page shows it, in the reader's language. */
export type PlanCopy = {
  readonly title: string;
  readonly body: string;
  readonly includes: readonly string[];
  readonly delivery: string | null;
};

export type PlanContent = {
  readonly prices: PlanPriceTable;
  readonly copy: Readonly<Partial<Record<PlanId, PlanCopy>>>;
};

const clean = (value: string | null | undefined): string => (value ?? "").trim();

const listOf = (value: string): string[] =>
  value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

/**
 * The code table, with any published record's prices taking its place per market.
 *
 * A record that somehow holds a zero or a non-number leaves the code price standing rather than
 * rendering "0" as a price, and an id the site does not know is ignored: the four plans are fixed
 * by the routes, so an unknown row has nowhere to render.
 */
export function priceTableFrom(rows: readonly PlanRow[]): PlanPriceTable {
  const table: Record<Currency, Record<PlanId, number | null>> = {
    EGP: { ...planPrices.EGP },
    SAR: { ...planPrices.SAR },
    USD: { ...planPrices.USD },
  };

  for (const row of rows) {
    if (!isPlanId(row.id)) continue;
    const byCurrency: Record<Currency, number> = {
      EGP: row.priceEgp,
      SAR: row.priceSar,
      USD: row.priceUsd,
    };
    for (const currency of currencies) {
      const price = byCurrency[currency];
      if (Number.isFinite(price) && price > 0) table[currency][row.id] = price;
    }
  }

  return table;
}

/**
 * Copy from published records, in the reader's language.
 *
 * A record that is missing a title or a description in the reader's language falls back to the
 * other language, and one missing both is skipped: the code copy is complete, so a record only
 * replaces it when it can stand on its own.
 */
export function planCopyFrom(
  rows: readonly PlanRow[],
  locale: Locale,
): Readonly<Partial<Record<PlanId, PlanCopy>>> {
  const arabic = locale === "ar";
  const copy: Partial<Record<PlanId, PlanCopy>> = {};

  for (const row of rows) {
    if (!isPlanId(row.id)) continue;
    const title = arabic ? clean(row.nameAr) || clean(row.nameEn) : clean(row.nameEn);
    const body = arabic
      ? clean(row.descriptionAr) || clean(row.descriptionEn)
      : clean(row.descriptionEn);
    if (!title || !body) continue;

    copy[row.id] = {
      title,
      body,
      includes: listOf(arabic ? row.featuresAr : row.featuresEn),
      delivery: (arabic ? clean(row.deliveryAr) : clean(row.deliveryEn)) || null,
    };
  }

  return copy;
}

/**
 * Published records, newest read of the request. An empty list means "use the code copy", which
 * is also what a database outage means: the page does not change because a table is unreachable.
 */
export const publishedPlanRows = cache(async (): Promise<readonly PlanRow[]> => {
  try {
    return await prisma.planCopy.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
  } catch {
    return [];
  }
});

/** What the pricing surfaces render: the prices, and any copy a published record supplies. */
export async function getPlanContent(locale: Locale): Promise<PlanContent> {
  const [published, preview] = await Promise.all([publishedPlanRows(), getContentPreview()]);
  let rows = published;
  if (preview?.type === "PLAN" && isPlanId(preview.id)) {
    try {
      const draft = await prisma.planCopy.findUnique({ where: { id: preview.id } });
      if (draft) rows = [...published.filter((row) => row.id !== draft.id), draft];
    } catch {
      // A preview read failure falls back to the published page.
    }
  }
  return { prices: priceTableFrom(rows), copy: planCopyFrom(rows, locale) };
}
