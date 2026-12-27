import type { PublicProject, PublicProjectDetail } from "@ms-realestate/contracts";

import type { Locale } from "@/i18n/locales";
import type { Project, ProjectComponent, RelatedProject } from "@/features/projects/types";

/**
 * Which path the public project reads take.
 *
 * `prisma` is the site reading its own database, which is what it has always done. `api` is
 * the same read through `apps/api`, which is where the cutover in #76 is going. The default
 * is `prisma` so that nothing changes until someone sets the variable on purpose.
 */
export type ProjectsSource = "prisma" | "api";

export function projectsSource(): ProjectsSource {
  return process.env["PUBLIC_DATA_SOURCE"] === "api" ? "api" : "prisma";
}

/** Where the API lives when the site reads through it. Server-only, never sent to a browser. */
export function apiBaseUrl(): string {
  const base = process.env["API_BASE_URL"] ?? "http://127.0.0.1:3002";
  return base.replace(/\/+$/, "");
}

/** A read that could not be answered. The pages already treat a failed read as "say so". */
export class ProjectsApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProjectsApiError";
  }
}

/** The API's own page bound; a longer catalogue is read page by page rather than truncated. */
const pageSize = 100;

async function readJson(path: string): Promise<Response> {
  try {
    return await fetch(`${apiBaseUrl()}${path}`, {
      cache: "no-store",
      headers: { accept: "application/json" },
    });
  } catch (error) {
    throw new ProjectsApiError(`${path} could not be reached: ${(error as Error).message}`);
  }
}

/** Every published project, in the API's own order, across as many pages as it takes. */
export async function fetchPublishedProjects(locale: Locale): Promise<PublicProject[]> {
  const projects: PublicProject[] = [];

  for (let page = 1; page < 100; page += 1) {
    const response = await readJson(`/projects?locale=${locale}&page=${page}&pageSize=${pageSize}`);
    if (!response.ok) throw new ProjectsApiError(`/projects answered ${response.status}`);

    const body = (await response.json()) as {
      projects: PublicProject[];
      totalPages?: number;
    };
    projects.push(...body.projects);

    const totalPages = body.totalPages ?? 1;
    if (page >= totalPages || body.projects.length === 0) break;
  }

  return projects;
}

/** One published project, or null when the API says it is not there. */
export async function fetchPublishedProject(
  locale: Locale,
  slug: string,
): Promise<PublicProjectDetail | null> {
  const response = await readJson(`/projects/${encodeURIComponent(slug)}?locale=${locale}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new ProjectsApiError(`/projects/${slug} answered ${response.status}`);

  const body = (await response.json()) as { project: PublicProjectDetail };
  return body.project;
}

/** The catalogue position the cards show: CASE–01, CASE–02, in the list's own order. */
export function projectRef(index: number): string {
  return `CASE–${String(index + 1).padStart(2, "0")}`;
}

/** `tech` is one TEXT column in the database; the components render it as a list. */
function techList(value: string | null): string[] {
  return (value ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

/**
 * The API's card, in the shape the pages already consume. `ref` is the catalogue position,
 * which is the one thing the API cannot know; everything else is copied as it arrives.
 */
export function projectFromApi(project: PublicProject, index: number): Project {
  return {
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    category: project.category,
    stack: project.stack,
    coverImage: project.coverImage,
    demoUrl: project.demoUrl,
    featured: project.featured,
    ref: projectRef(index),
    version: project.version ?? "v1",
    secondaryImage: project.secondaryImage ?? null,
  };
}

/** The API's detail read, in the shape the detail page consumes. */
export function detailFromApi(project: PublicProjectDetail): PublicProject & {
  readonly version: string;
  readonly secondaryImage: string | null;
  readonly components: ProjectComponent[];
  readonly related: RelatedProject[];
} {
  return {
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    description: project.description,
    category: project.category,
    stack: project.stack,
    coverImage: project.coverImage,
    demoUrl: project.demoUrl,
    featured: project.featured,
    version: project.version ?? "v1",
    secondaryImage: project.secondaryImage ?? null,
    components: project.components.map((component) => ({
      name: component.name,
      description: component.description,
      tech: techList(component.tech),
    })),
    related: project.related.map((entry) => ({
      slug: entry.slug,
      title: entry.title,
      summary: entry.summary,
      coverImage: entry.coverImage,
      secondaryImage: entry.secondaryImage,
      version: entry.version,
      label: entry.label,
    })),
  };
}
