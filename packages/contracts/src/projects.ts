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

/**
 * Every stored value a category slug still resolves from, so a filter keeps matching rows
 * written before the taxonomy migration. The one row whose stored value disagrees with the
 * slug the site shows (Al Marsa Yacht) is not covered here; it is a display mapping only.
 */
export function storedCategoriesFor(slug: ProjectCategorySlug): readonly string[] {
  return Object.entries(storageCategorySlugs)
    .filter(([, value]) => value === slug)
    .map(([stored]) => stored);
}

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
  /** Shown above the project's logo on hover. Optional so older readers still typecheck. */
  readonly version?: string;
  /** The image the home cards swap to on hover; null or absent means the cover stays. */
  readonly secondaryImage?: string | null;
}

/** One thing a project is made of, in the order the detail page reads them. */
export interface ProjectComponentView {
  readonly name: string;
  readonly description: string;
  readonly tech: string | null;
}

/** What the dashboard reads and writes for one part, both locales at once. */
export interface ProjectComponentInput {
  readonly nameAr: string;
  readonly nameEn: string;
  readonly descriptionAr: string;
  readonly descriptionEn: string;
  readonly tech: string | null;
}

/** A catalogue entry this one points at, already resolved for one locale. */
export interface RelatedProjectView {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly coverImage: string;
  readonly secondaryImage: string | null;
  readonly version: string;
  readonly label: string | null;
}

/** `GET /projects/:slug` answers this: the card plus what it is made of and what it pairs with. */
export interface PublicProjectDetail extends PublicProject {
  readonly components: readonly ProjectComponentView[];
  readonly related: readonly RelatedProjectView[];
}

/** `GET /api/projects` uses this array as its `projects` field. */
export type PublicProjectList = readonly PublicProject[];
