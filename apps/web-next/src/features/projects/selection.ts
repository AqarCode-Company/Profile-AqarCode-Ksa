import { projectFilters, type Project, type ProjectCategory, type ProjectFilter } from "./types";

/**
 * Nine per page: a full page is three rows of three on a laptop, and the list is laid out
 * in a wrapping flex row so a short final row centres instead of leaving a gap.
 */
export const LIST_PAGE_SIZE = 9;
export const SHOWCASE_SIZE = 3;

type SearchValue = string | string[] | undefined;

export function parseProjectFilter(value: SearchValue): ProjectFilter {
  return projectFilters.find((filter) => filter === value) ?? "all";
}

export function parseProjectPage(value: SearchValue): number {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function selectShowcase(projects: readonly Project[], category: ProjectCategory) {
  return projects
    .filter((project) => project.category === category)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, SHOWCASE_SIZE);
}

export function selectProjects(
  projects: readonly Project[],
  active: ProjectFilter,
  requestedPage: number,
) {
  const filtered =
    active === "all" ? projects : projects.filter((project) => project.category === active);
  const pageCount = Math.max(1, Math.ceil(filtered.length / LIST_PAGE_SIZE));
  const current = Math.min(Math.max(requestedPage, 1), pageCount);
  const visible = filtered.slice((current - 1) * LIST_PAGE_SIZE, current * LIST_PAGE_SIZE);

  return { current, pageCount, visible };
}
