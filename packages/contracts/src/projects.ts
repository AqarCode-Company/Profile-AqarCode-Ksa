/** Category slugs the public site and the admin dashboard both speak. */
export const projectCategorySlugs = ["hospitality", "marketplaces", "services"] as const;

export type ProjectCategorySlug = (typeof projectCategorySlugs)[number];

/**
 * One published project as the API returns it, already resolved to a single locale.
 * Both the public site and the dashboard read projects through this shape.
 */
export interface PublicProject {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly description: string;
  readonly category: ProjectCategorySlug;
  readonly stack: readonly string[];
  readonly coverImage: string;
  readonly demoUrl: string | null;
  readonly featured: boolean;
}

/** `GET /api/projects` answers with a bare array of projects. */
export type PublicProjectList = readonly PublicProject[];
