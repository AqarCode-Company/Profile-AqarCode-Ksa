/** The About tab's storyboard: one chapter per sector, in order, bilingual in the dashboard. */

export interface StoryProjectRef {
  readonly slug: string;
  readonly nameEn: string;
  readonly nameAr: string;
}

/** What the site reads: one locale resolved, and only the published chapters. */
export interface StoryChapterView {
  readonly id: string;
  readonly slug: string;
  /** Null when the year is not recorded. The page renders no year rather than a guess. */
  readonly year: string | null;
  readonly sector: string;
  readonly title: string;
  readonly body: string;
  readonly projects: readonly StoryProjectRef[];
  readonly stack: readonly string[];
}

/** What the dashboard edits: both locales, the order, and whether it is live. */
export interface AdminStoryChapter {
  readonly id: string;
  readonly slug: string;
  readonly year: string | null;
  readonly sectorAr: string;
  readonly sectorEn: string;
  readonly titleAr: string;
  readonly titleEn: string;
  readonly bodyAr: string;
  readonly bodyEn: string;
  /** Catalogue slugs, as the dashboard edits them. */
  readonly projects: readonly string[];
  readonly stack: readonly string[];
  readonly published: boolean;
  readonly sortOrder: number;
}

export interface AdminStoryChapterInput {
  readonly slug: string;
  readonly year: string | null;
  readonly sectorAr: string;
  readonly sectorEn: string;
  readonly titleAr: string;
  readonly titleEn: string;
  readonly bodyAr: string;
  readonly bodyEn: string;
  readonly projects: readonly string[];
  readonly stack: readonly string[];
  readonly published: boolean;
  readonly sortOrder: number;
}

export type StoryChapterErrorCode =
  | "slug_invalid"
  | "slug_taken"
  | "year_invalid"
  | "text_required"
  | "projects_invalid"
  | "stack_invalid"
  | "sort_order_invalid"
  | "not_found";
