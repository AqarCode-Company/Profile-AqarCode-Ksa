"use client";

export const projectCategories = ["hospitality", "marketplaces", "services"] as const;

export type ProjectCategory = (typeof projectCategories)[number];

export const projectIds = [
  "duset-hotels",
  "stayro",
  "dahab-hostel",
  "vingo-roll",
  "new-cetris",
  "almarsa-yacht",
] as const;

export type ProjectId = (typeof projectIds)[number];

/** Locale-neutral project identity; titles and summaries live in the dictionaries. */
export interface Project {
  readonly id: ProjectId;
  readonly category: ProjectCategory;
  readonly image: string;
  readonly ref: string;
  readonly stack: readonly string[];
  /** Public deployment demo — never a private repository or production URL. */
  readonly demoUrl: string;
}

export const projectFilters = ["all", ...projectCategories] as const;

export type ProjectFilter = (typeof projectFilters)[number];
