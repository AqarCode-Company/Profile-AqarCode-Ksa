import type { Locale } from "@/i18n/locales";

import type { ProjectFilter } from "./types";

export function projectsPath(filter: ProjectFilter = "all", page = 1): string {
  const params = new URLSearchParams();
  if (filter !== "all") params.set("category", filter);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return `/projects${query ? `?${query}` : ""}`;
}

export function projectPath(slug: string): string {
  return `/projects/${encodeURIComponent(slug)}`;
}

export function localizedProjectPath(locale: Locale, path: string): string {
  return `/${locale}${path}`;
}
