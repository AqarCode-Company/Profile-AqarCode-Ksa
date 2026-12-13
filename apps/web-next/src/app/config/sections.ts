/**
 * The home page's numbered sections, in the order they appear.
 *
 * The numbers are read from this list rather than typed into each section, so adding,
 * removing or reordering a section renumbers the page and cannot leave two sections
 * wearing the same number.
 */
export const homeSections = ["projects", "services", "stack", "pricing", "testimonials"] as const;

export type HomeSectionId = (typeof homeSections)[number];

/** The section's two-digit number, such as "03". Empty when the id is not on the home page. */
export function sectionIndex(id: HomeSectionId): string {
  const position = homeSections.indexOf(id);
  return position < 0 ? "" : String(position + 1).padStart(2, "0");
}
