export type ProjectCategory = "Listings & Search" | "Brokerage Operations" | "Buyer Experience";

export interface ProjectSpec {
  readonly label: string;
  readonly value: string;
}

export interface Project {
  readonly title: string;
  readonly category: ProjectCategory;
  readonly image: string;
  readonly ref: string;
  readonly summary: string;
  readonly specs: readonly ProjectSpec[];
  readonly stack: readonly string[];
}

export const projectFilters = [
  "All",
  "Listings & Search",
  "Brokerage Operations",
  "Buyer Experience",
] as const;

export type ProjectFilter = (typeof projectFilters)[number];
