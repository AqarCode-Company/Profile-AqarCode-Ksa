import type { Dictionary } from "@/i18n";

export type NavigationKey = keyof Pick<
  Dictionary["nav"],
  "portfolio" | "services" | "pricing" | "trackRecord" | "about" | "contact"
>;

/** Hrefs are locale-independent; labels are resolved from the dictionary at render time. */
export interface NavigationLink {
  readonly key: NavigationKey;
  readonly href: `#${string}` | `/${string}`;
}
