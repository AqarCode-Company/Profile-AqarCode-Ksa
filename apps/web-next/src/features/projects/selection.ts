"use client";

import type { Project, ProjectFilter } from "./types";

export interface ProjectSelection {
  readonly current: number;
  readonly filtered: readonly Project[];
  readonly pageCount: number;
  readonly visible: readonly Project[];
}

/** Pure projection used by both the hook and the unit tests. */
export function selectProjects(
  projects: readonly Project[],
  active: ProjectFilter,
  requestedPage: number,
  pageSize: number,
): ProjectSelection {
  const filtered =
    active === "all" ? projects : projects.filter((project) => project.category === active);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(Math.max(requestedPage, 1), pageCount);
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);

  return { current, filtered, pageCount, visible };
}
