import type { Project as ProjectRow } from "@prisma/client";

import type { ProjectExtras } from "@/features/projects/types";

import { resolveStoredProjectCategory, type PublicProject } from "@ms-realestate/contracts";

import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/locales";

export type { PublicProject };

/** Unknown or missing locales fall back to English rather than erroring. */
export function resolveLocale(value: string | null | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/**
 * The fields the dashboard is adding are not in the generated Prisma types yet, so they
 * are read through a narrow, typed adapter. Each one defaults when the column is missing,
 * which is why the site renders correctly before and after the migration.
 */
type LooseRow = Record<string, unknown>;

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** `{ name, description, tech }` in the dashboard's order; tech may arrive as one string. */
function components(value: unknown): ProjectExtras["components"] {
  if (!Array.isArray(value)) return undefined;
  const out: { name: string; description: string; tech: string[] }[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as LooseRow;
    const name = text(item["name"]);
    const description = text(item["description"]);
    const rawTech = item["tech"];
    const tech = Array.isArray(rawTech)
      ? rawTech.filter((part): part is string => typeof part === "string")
      : typeof rawTech === "string"
        ? rawTech
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean)
        : [];
    if (name && description) out.push({ name, description, tech });
  }
  return out.length ? out : undefined;
}

/** Related projects come back already resolved and already filtered to published rows. */
function related(value: unknown): ProjectExtras["related"] {
  if (!Array.isArray(value)) return undefined;
  const out: {
    slug: string;
    title: string;
    summary: string;
    coverImage: string;
    secondaryImage: string | null;
    version: string;
    label: string | null;
  }[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as LooseRow;
    const slug = text(item["slug"]);
    const title = text(item["title"]);
    if (!slug || !title) continue;
    out.push({
      slug,
      title,
      summary: text(item["summary"]) ?? "",
      coverImage: text(item["coverImage"]) ?? "",
      secondaryImage: text(item["secondaryImage"]),
      version: text(item["version"]) ?? "v1",
      label: text(item["label"]),
    });
  }
  return out.length ? out : undefined;
}

export function projectExtras(row: ProjectRow): ProjectExtras {
  const loose = row as unknown as LooseRow;
  return {
    version: text(loose["version"]) ?? "v1",
    secondaryImage: text(loose["secondaryImage"]),
    components: components(loose["components"]),
    related: related(loose["related"]),
  };
}

/**
 * Maps a database row to the shape the site consumes for one locale. Kept pure and
 * exported so it can be tested without a database.
 */
export function toPublicProject(row: ProjectRow, locale: Locale): PublicProject {
  return {
    slug: row.slug,
    title: locale === "ar" ? row.titleAr : row.titleEn,
    summary: locale === "ar" ? row.summaryAr : row.summaryEn,
    description: locale === "ar" ? row.descriptionAr : row.descriptionEn,
    category: resolveStoredProjectCategory(row.category, row.slug),
    stack: row.stack,
    coverImage: row.coverImage,
    demoUrl: row.demoUrl,
    featured: row.featured,
    version: row.version,
    secondaryImage: row.secondaryImage,
  };
}

/** Display order is explicit; slug breaks ties so the list is stable between requests. */
export const publishedProjectsOrder = [{ sortOrder: "asc" }, { slug: "asc" }] as const;
