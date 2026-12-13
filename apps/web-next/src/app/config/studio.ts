/**
 * The year the studio's first build started.
 *
 * The home page counts years of practice from here, so the figure moves on by itself each
 * January and this is the only line to change if the start year is different.
 */
export const practiceStartYear = 2021;

/** Completed years since `practiceStartYear`. */
export function yearsOfPractice(today: Date = new Date()): number {
  return Math.max(0, today.getFullYear() - practiceStartYear);
}
