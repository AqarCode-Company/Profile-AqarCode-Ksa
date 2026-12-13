import {
  projectCategorySlugs,
  type ProjectCategorySlug,
  type PublicProject,
} from "@ms-realestate/contracts";

export const projectCategories = projectCategorySlugs;
export const projectFilters = ["all", ...projectCategories] as const;
export type ProjectFilter = (typeof projectFilters)[number];
export type ProjectCategory = ProjectCategorySlug;
export type Project = Omit<PublicProject, "description"> & { readonly ref: string };
