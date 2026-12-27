/**
 * The public project reads. `PUBLIC_DATA_SOURCE=api` sends them through `apps/api` instead of
 * the site's own Prisma client; anything else, including unset, keeps the direct read. The
 * returned shapes are the same either way, so the pages do not know which path answered.
 */
import { cache } from "react";

import type { Project, ProjectComponent, RelatedProject } from "@/features/projects/types";
import type { Locale } from "@/i18n/locales";

import { prisma } from "./prisma";
import { projectExtras, publishedProjectsOrder, toPublicProject } from "./projects-api";
import {
  detailFromApi,
  fetchPublishedProject,
  fetchPublishedProjects,
  projectFromApi,
  projectsSource,
} from "./projects-source";

type Row = Parameters<typeof toPublicProject>[0];

/** One row of the dashboard's `ProjectComponent` table, as this read returns it. */
/** One `ProjectComponent` row. `tech` is a single TEXT column, not an array. */
export type ComponentRow = {
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  tech: string | null;
};

/** One joined `ProjectRelation` row: the target project plus that relation's label. */
export type RelationRow = {
  slug: string;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  coverImage: string;
  secondaryImage: string | null;
  version: string | null;
  labelEn: string | null;
  labelAr: string | null;
};

const clean = (value: string | null | undefined) => (value && value.trim() ? value.trim() : null);

/** Ordered by the dashboard's sortOrder; the locale's words, falling back to English. */
export function mapComponents(rows: readonly ComponentRow[], locale: Locale): ProjectComponent[] {
  return rows
    .map((row) => {
      const name = locale === "ar" ? (clean(row.nameAr) ?? clean(row.nameEn)) : clean(row.nameEn);
      const description =
        locale === "ar"
          ? (clean(row.descriptionAr) ?? clean(row.descriptionEn))
          : clean(row.descriptionEn);
      if (!name || !description) return null;
      const tech = (clean(row.tech) ?? "")
        .split(",")
        .map((part) => part.trim())
        .filter((part) => part.length > 0);
      return { name, description, tech };
    })
    .filter(
      (component): component is { name: string; description: string; tech: string[] } =>
        component !== null,
    );
}

export function mapRelations(rows: readonly RelationRow[], locale: Locale): RelatedProject[] {
  return rows.map((row) => ({
    slug: row.slug,
    title: (locale === "ar" ? (clean(row.titleAr) ?? row.titleEn) : row.titleEn) ?? row.slug,
    summary: (locale === "ar" ? (clean(row.summaryAr) ?? row.summaryEn) : row.summaryEn) ?? "",
    coverImage: row.coverImage,
    secondaryImage: clean(row.secondaryImage),
    version: clean(row.version) ?? "v1",
    label: locale === "ar" ? (clean(row.labelAr) ?? clean(row.labelEn)) : clean(row.labelEn),
  }));
}

/**
 * The dashboard's two child tables, read beside the project itself. The migration may not
 * have run yet, so a missing table is an expected state, not an error: the sections that
 * depend on it stay hidden and the page renders the rest.
 */
async function loadComponents(projectId: string, locale: Locale): Promise<ProjectComponent[]> {
  try {
    // Typed read: the client qualifies the schema, unlike raw SQL, whose result depends on
    // the pooled connection's search_path.
    const rows = await prisma.projectComponent.findMany({
      where: { projectId },
      select: {
        nameEn: true,
        nameAr: true,
        descriptionEn: true,
        descriptionAr: true,
        tech: true,
      },
      orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }],
    });
    return mapComponents(rows, locale);
  } catch {
    return [];
  }
}

async function loadRelations(projectId: string, locale: Locale): Promise<RelatedProject[]> {
  try {
    const rows = await prisma.projectRelation.findMany({
      where: { sourceId: projectId, target: { status: "PUBLISHED" } },
      select: {
        labelEn: true,
        labelAr: true,
        target: {
          select: {
            slug: true,
            titleEn: true,
            titleAr: true,
            summaryEn: true,
            summaryAr: true,
            coverImage: true,
            secondaryImage: true,
            version: true,
            sortOrder: true,
          },
        },
      },
      orderBy: [{ target: { sortOrder: "asc" } }, { target: { slug: "asc" } }],
    });
    return mapRelations(
      rows.map((row) => ({
        slug: row.target.slug,
        titleEn: row.target.titleEn,
        titleAr: row.target.titleAr,
        summaryEn: row.target.summaryEn,
        summaryAr: row.target.summaryAr,
        coverImage: row.target.coverImage,
        secondaryImage: row.target.secondaryImage,
        version: row.target.version,
        labelEn: row.labelEn,
        labelAr: row.labelAr,
      })),
      locale,
    );
  } catch {
    return [];
  }
}

function withExtras(row: Row, locale: Locale, ref: string): Project {
  const { slug, title, summary, category, stack, coverImage, demoUrl, featured } = toPublicProject(
    row,
    locale,
  );
  const extras = projectExtras(row);
  return {
    slug,
    title,
    summary,
    category,
    stack,
    coverImage,
    demoUrl,
    featured,
    ref,
    ...extras,
    // The list type requires both fields, and projectExtras always resolves them; stating
    // them here keeps the spread from widening them back to optional.
    version: extras.version ?? "v1",
    secondaryImage: extras.secondaryImage ?? null,
  };
}

/**
 * The same read, for a page that must render whatever the database is doing.
 *
 * A page that throws on a database outage takes the whole layout with it: the response is
 * Next's own error shell, with no lang, no dir, no navigation and no footer. A catalogue that
 * cannot be read is a bad five minutes, not a reason to hand a visitor a bare error page, so
 * this returns the failure instead of raising it and the page says so in its own words.
 */
export async function readPublishedProjects(
  locale: Locale,
): Promise<{ readonly ok: true; readonly projects: readonly Project[] } | { readonly ok: false }> {
  try {
    return { ok: true, projects: await listPublishedProjects(locale) };
  } catch {
    return { ok: false };
  }
}

export async function listPublishedProjects(locale: Locale): Promise<readonly Project[]> {
  if (projectsSource() === "api") {
    const projects = await fetchPublishedProjects(locale);
    return projects.map((project, index) => projectFromApi(project, index));
  }

  const rows = await prisma.project.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [...publishedProjectsOrder],
  });

  return rows.map((row, index) =>
    withExtras(row, locale, `CASE–${String(index + 1).padStart(2, "0")}`),
  );
}

/** The single-project read, with the same rule: report the failure, do not raise it. */
export async function readPublishedProject(locale: Locale, slug: string) {
  try {
    return { ok: true as const, project: await findPublishedProject(locale, slug) };
  } catch {
    return { ok: false as const };
  }
}

// Metadata and the page share the same lookup within a request.
export const findPublishedProject = cache(async (locale: Locale, slug: string) => {
  if (projectsSource() === "api") {
    const project = await fetchPublishedProject(locale, slug);
    return project ? detailFromApi(project) : null;
  }

  const row = await prisma.project.findUnique({ where: { slug, status: "PUBLISHED" } });
  if (!row) return null;
  const publicProject = toPublicProject(row, locale);
  const extras = projectExtras(row);
  const [components, related] = await Promise.all([
    loadComponents(row.id, locale),
    loadRelations(row.id, locale),
  ]);
  return {
    ...publicProject,
    ...extras,
    components: components.length ? components : extras.components,
    related: related.length ? related : extras.related,
  };
});
