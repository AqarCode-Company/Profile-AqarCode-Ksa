import type { Project as ProjectRow, ProjectCategory } from "@prisma/client";

import type { ProjectCategorySlug, PublicProject } from "@ms-realestate/contracts";

import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/locales";

export type { PublicProject };

/** The site's own category slugs, so the API speaks the same vocabulary as the UI. */
export const categorySlug: Record<ProjectCategory, ProjectCategorySlug> = {
  HOSPITALITY: "hospitality",
  MARKETPLACES: "marketplaces",
  SERVICES: "services",
};

/** Unknown or missing locales fall back to English rather than erroring. */
export function resolveLocale(value: string | null | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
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
    category: categorySlug[row.category],
    stack: row.stack,
    coverImage: row.coverImage,
    demoUrl: row.demoUrl,
    featured: row.featured,
  };
}

/** Display order is explicit; slug breaks ties so the list is stable between requests. */
export const publishedProjectsOrder = [{ sortOrder: "asc" }, { slug: "asc" }] as const;
