/**
 * Covers that ship a 700-wide sibling next to the 1400-wide file.
 *
 * Every cover the seed adds gets both sizes, so the card grids and the showcase deck can
 * serve a smaller file on phones. A cover uploaded from the dashboard has no sibling until
 * someone generates one, so it stays on the single 1400-wide file: keep this list in step
 * with `apps/web-next/public/images` rather than guessing from the file name.
 */
export const responsiveCovers: ReadonlySet<string> = new Set([
  "/images/duset-hotels.webp",
  "/images/stayro.webp",
  "/images/dahab-hostel.webp",
  "/images/vingo-roll.webp",
  "/images/new-cetris.webp",
  "/images/almarsa-yacht.webp",
  "/images/italia-hotel-cairo.webp",
  "/images/al-goroob-tourism.webp",
  "/images/adnan-tours.webp",
  "/images/awzan.webp",
  "/images/egyproperty.webp",
  "/images/marseilia-group.webp",
  "/images/gammbaz.webp",
  "/images/beit-el-saad.webp",
  "/images/sal7lyy.webp",
  "/images/stepinside.webp",
]);

/** `srcSet` for a cover that has a 700-wide sibling, `undefined` for one that does not. */
export function coverSrcSet(coverImage: string): string | undefined {
  if (!responsiveCovers.has(coverImage)) return undefined;
  return `${coverImage.replace(".webp", "-700.webp")} 700w, ${coverImage} 1400w`;
}
