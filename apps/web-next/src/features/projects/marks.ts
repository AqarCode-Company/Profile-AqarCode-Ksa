/**
 * Logo marks taken from each project's own live deployment.
 *
 * `lockup` is a logo that already carries the project name, so the strip shows the image
 * alone. `mark` is a symbol whose site sets the name in type next to it, so the strip
 * builds that lockup itself: the mark plus the name in the site's own display face. A
 * project with no entry has no logo on its site and appears as a wordmark alone.
 *
 * Every file is a black silhouette on transparent, one optical height, so the strip reads
 * the same on light and dark: the component inverts it in dark mode.
 */
export type ProjectMarkKind = "lockup" | "mark";

export const projectMarks: Readonly<Record<string, ProjectMarkKind>> = {
  "duset-hotels": "lockup",
  "dahab-hostel": "lockup",
  "beit-el-saad": "lockup",
  "adnan-tours": "mark",
  "awzan": "mark",
  "egyproperty": "mark",
  "gammbaz": "mark",
  "new-cetris": "mark",
  "sal7lyy": "mark",
  "stepinside": "mark",
};

/** The logo file for a project, or null when its site has none. */
export function markSrc(slug: string): string | null {
  return slug in projectMarks ? `/images/project-logos/${slug}.png` : null;
}
