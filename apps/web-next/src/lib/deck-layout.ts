/** Where a pinned card sits, and whether it has room to be pinned at all. */

/** Breathing room between the fixed header and a pinned card. */
export const NAV_GAP = 12;

/** Each pinned card steps down a little, so the stack shows its edges. */
export const STICKY_STEP = 20;

/** Room kept between a pinned card and anything fixed at the bottom of the viewport. */
export const BANNER_GAP = 16;

/** The card must end at least this far above the bottom of the viewport. */
export const MIN_ROOM = 16;

/** Top edge for the card at `index`, measured from the bottom of the real header. */
export function pinnedTop(navBottom: number, index: number): number {
  return Math.round(navBottom + NAV_GAP + index * STICKY_STEP);
}

/**
 * A card is only pinned when its whole height fits between the header and whatever is
 * fixed at the bottom, so a pinned card never hides its own details box.
 */
export function fitsViewport(
  cardHeight: number,
  top: number,
  bottomRoom: number,
  viewportHeight: number,
): boolean {
  return cardHeight + top + bottomRoom + MIN_ROOM <= viewportHeight;
}
