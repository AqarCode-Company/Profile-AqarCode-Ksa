/** How much room the page must leave clear while the consent banner is up. */

/** Gap kept between the page's last content and the banner. */
export const BANNER_GAP = 16;

/** The banner never reserves more than this share of the viewport. */
export const MAX_ROOM_RATIO = 0.4;

/**
 * Space to reserve under the page content, from the banner's own top edge.
 * `null` means no banner is on the page, so nothing is reserved.
 */
export function bannerRoom(viewportHeight: number, bannerTop: number | null): number {
  if (bannerTop === null || viewportHeight <= 0) return 0;
  const occupied = Math.max(0, viewportHeight - bannerTop) + BANNER_GAP;
  return Math.min(Math.round(occupied), Math.round(viewportHeight * MAX_ROOM_RATIO));
}
