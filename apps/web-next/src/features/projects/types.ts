import {
  projectCategorySlugs,
  type ProjectCategorySlug,
  type PublicProject,
} from "@ms-realestate/contracts";

export const projectCategories = projectCategorySlugs;
export const projectFilters = ["all", ...projectCategories] as const;
export type ProjectFilter = (typeof projectFilters)[number];
export type ProjectCategory = ProjectCategorySlug;
/** One block of the project's build, exactly as the dashboard orders and writes it. */
export type ProjectComponent = {
  readonly name: string;
  readonly description: string;
  readonly tech: readonly string[];
};

/** A related project, already resolved in the requested locale by the API. */
export type RelatedProject = {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly coverImage: string;
  readonly secondaryImage: string | null;
  readonly version: string;
  readonly label: string | null;
};

/**
 * The dashboard's fields. Optional here so the site builds and renders before the columns
 * land; each one has a stated fallback in the UI.
 */
export type ProjectExtras = {
  /** Shipped version shown on hover in the clients strip. Falls back to "v1". */
  readonly version?: string | undefined;
  /** Second image revealed on card hover. Falls back to the primary cover. */
  readonly secondaryImage?: string | null | undefined;
  /** What the project is made of, in the dashboard's own words and order. */
  readonly components?: readonly ProjectComponent[] | undefined;
  /** Relations the editor chose. Never filled in by the site. */
  readonly related?: readonly RelatedProject[] | undefined;
};

export type Project = Omit<PublicProject, "description"> & { readonly ref: string } & ProjectExtras;
