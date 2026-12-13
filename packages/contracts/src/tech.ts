/** The home page's tech stack: groups of technologies, in order, no counters and no levels. */
export interface TechItemView {
  readonly id: string;
  readonly name: string;
  readonly iconKey: string | null;
  /** Rendered in the round "other skills" row rather than the tag row. */
  readonly isOther: boolean;
}

export interface TechGroupView {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly items: readonly TechItemView[];
}

/** What the dashboard edits: both locales at once, plus the order. */
export interface AdminTechItem {
  readonly id: string;
  readonly name: string;
  /** The Arabic name; the marks and the tag wall fall back to `name` when it is empty. */
  readonly nameAr: string | null;
  readonly iconKey: string | null;
  readonly isOther: boolean;
}

export interface AdminTechGroup {
  readonly id: string;
  readonly titleAr: string;
  readonly titleEn: string;
  readonly descriptionAr: string;
  readonly descriptionEn: string;
  readonly sortOrder: number;
  readonly items: readonly AdminTechItem[];
}

export interface AdminTechGroupInput {
  readonly titleAr: string;
  readonly titleEn: string;
  readonly descriptionAr: string;
  readonly descriptionEn: string;
  readonly sortOrder: number;
  readonly items: readonly {
    readonly name: string;
    readonly nameAr: string | null;
    readonly iconKey: string | null;
    readonly isOther: boolean;
  }[];
}

export type TechErrorCode =
  | "title_required"
  | "description_required"
  | "item_invalid"
  | "icon_invalid"
  | "sort_order_invalid"
  | "not_found";
