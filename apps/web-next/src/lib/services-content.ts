import { cache } from "react";

import { getServiceEntries, type ServiceEntry } from "@/features/services/catalog";
import type { Locale } from "@/i18n/locales";

import { contentSource, fetchContentJson } from "./content-source";
import { prisma } from "./prisma";
import { getContentPreview } from "./content-preview";

/**
 * The services page reads published records from the dashboard, and falls back to the copy in
 * the catalogue for anything not published there.
 *
 * The fallback is the point: the site has to keep working exactly as it does today if nobody
 * ever opens the dashboard, so a service with no published record is rendered from code, and a
 * database that cannot be read is the same as no records at all - not an error page.
 */

export type ServiceRow = {
  id: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  audienceEn: string;
  audienceAr: string;
  processEn: string;
  processAr: string;
  deliverablesEn: string;
  deliverablesAr: string;
};

const listOf = (value: string): string[] =>
  value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const clean = (value: string | null | undefined): string => (value ?? "").trim();

/** One record as the page shows it, in the reader's language. */
export function toServiceEntry(row: ServiceRow, locale: Locale): ServiceEntry | null {
  const arabic = locale === "ar";
  const title = arabic ? clean(row.titleAr) || clean(row.titleEn) : clean(row.titleEn);
  const description = arabic
    ? clean(row.descriptionAr) || clean(row.descriptionEn)
    : clean(row.descriptionEn);
  if (!title || !description) return null;

  return {
    id: row.id,
    title,
    description,
    audience: arabic ? clean(row.audienceAr) : clean(row.audienceEn),
    process: listOf(arabic ? row.processAr : row.processEn),
    deliverables: listOf(arabic ? row.deliverablesAr : row.deliverablesEn),
    // A published record cannot claim a service is ready; the label lives with the code copy.
    badge: null,
  };
}

/**
 * Published records, keyed by id. An empty map means "use the code copy", which is also what
 * a database outage means: the page does not change because a table is unreachable.
 */
export const publishedServiceRows = cache(async (): Promise<readonly ServiceRow[]> => {
  if (contentSource() === "api") {
    try {
      // The API returns the published rows of the same table, so the row shape is unchanged
      // and the merge below does not need to know which path answered.
      const body = await fetchContentJson<{ services: readonly ServiceRow[] }>("/services");
      return body.services;
    } catch {
      // An unreachable API is the same as no records: the page shows its code copy.
      return [];
    }
  }

  try {
    return await prisma.serviceCopy.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
  } catch {
    return [];
  }
});

/**
 * Code copy, with any database record taking its place by id. A record for a service the code
 * does not know about still belongs on the page, at the end, rather than disappearing because
 * the code copy has no slot for it.
 */
export function mergeServiceEntries(
  base: readonly ServiceEntry[],
  rows: readonly ServiceRow[],
  locale: Locale,
): readonly ServiceEntry[] {
  if (rows.length === 0) return base;

  const byId = new Map<string, ServiceEntry>();
  for (const row of rows) {
    const entry = toServiceEntry(row, locale);
    if (entry) byId.set(row.id, entry);
  }

  const merged = base.map((entry) => byId.get(entry.id) ?? entry);
  const known = new Set(base.map((entry) => entry.id));
  for (const [id, entry] of byId) {
    if (!known.has(id)) merged.push(entry);
  }
  return merged;
}

/** Published catalogue, with only the record bound to the preview cookie overlaid. */
export const getServiceEntriesWithContent = cache(
  async (locale: Locale): Promise<readonly ServiceEntry[]> => {
    const [published, preview] = await Promise.all([publishedServiceRows(), getContentPreview()]);
    if (preview?.type !== "SERVICE") {
      return mergeServiceEntries(getServiceEntries(locale), published, locale);
    }

    try {
      const draft = await prisma.serviceCopy.findUnique({ where: { id: preview.id } });
      const rows = draft ? [...published.filter((row) => row.id !== draft.id), draft] : published;
      return mergeServiceEntries(getServiceEntries(locale), rows, locale);
    } catch {
      return mergeServiceEntries(getServiceEntries(locale), published, locale);
    }
  },
);
