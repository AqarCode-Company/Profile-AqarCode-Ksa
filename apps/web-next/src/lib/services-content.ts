import { cache } from "react";

import { getServiceEntries, type ServiceEntry } from "@/features/services/catalog";
import type { Locale } from "@/i18n/locales";

import { prisma } from "./prisma";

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
  };
}

/**
 * Published records, keyed by id. An empty map means "use the code copy", which is also what
 * a database outage means: the page does not change because a table is unreachable.
 */
export const publishedServiceRows = cache(async (): Promise<readonly ServiceRow[]> => {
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

/** The catalogue for one locale: code copy, with any published record taking its place. */
export async function getServiceEntriesWithContent(
  locale: Locale,
): Promise<readonly ServiceEntry[]> {
  return mergeServiceEntries(getServiceEntries(locale), await publishedServiceRows(), locale);
}

/**
 * Drafts, for a signed-in admin previewing the page. Not a public read: the caller has to have
 * proved who they are before it is asked for, and nothing here decides that.
 */
export const draftServiceRows = cache(async (): Promise<readonly ServiceRow[]> => {
  try {
    return await prisma.serviceCopy.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
  } catch {
    return [];
  }
});

export async function getServiceEntriesForPreview(
  locale: Locale,
): Promise<readonly ServiceEntry[]> {
  return mergeServiceEntries(getServiceEntries(locale), await draftServiceRows(), locale);
}
