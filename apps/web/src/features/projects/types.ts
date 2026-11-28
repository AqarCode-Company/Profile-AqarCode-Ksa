export const projectCategories = [
  "Hospitality & Travel",
  "Marketplaces",
  "Service Platforms",
] as const;

export type ProjectCategory = (typeof projectCategories)[number];

export interface Project {
  readonly title: string;
  readonly category: ProjectCategory;
  readonly image: string;
  readonly ref: string;
  readonly summary: string;
  readonly stack: readonly string[];
  /** Public deployment demo — never a private repository or production URL. */
  readonly demoUrl: string;
}

export const projectFilters = ["All", ...projectCategories] as const;

export type ProjectFilter = (typeof projectFilters)[number];
