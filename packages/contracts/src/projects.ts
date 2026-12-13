/** Category slugs the public site and the admin dashboard both speak. */
export const projectCategorySlugs = [
  "hotels",
  "travel",
  "real-estate",
  "services",
  "accessories",
] as const;

export type ProjectCategorySlug = (typeof projectCategorySlugs)[number];

/** Storage values supported during the additive enum rollout. */
const storageCategorySlugs = {
  HOSPITALITY: "hotels",
  MARKETPLACES: "accessories",
  SERVICES: "services",
  HOTELS: "hotels",
  TRAVEL: "travel",
  REAL_ESTATE: "real-estate",
  ACCESSORIES: "accessories",
} as const satisfies Record<string, ProjectCategorySlug>;

/** Project existing rows without rewriting them while old readers still run. */
export function resolveStoredProjectCategory(
  category: keyof typeof storageCategorySlugs,
  slug: string,
): ProjectCategorySlug {
  // The user placed Al Marsa Yacht under services; the row keeps its old stored value until
  // the catalogue migration runs.
  if (category === "HOSPITALITY" && slug === "almarsa-yacht") return "services";
  return storageCategorySlugs[category];
}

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

/** `GET /api/projects` uses this array as its `projects` field. */
export type PublicProjectList = readonly PublicProject[];
