"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { onConsentChange } from "@/features/consent/consent";
import { BANNER_GAP, MIN_ROOM, STICKY_STEP, pinnedTop } from "@/lib/deck-layout";
import { cn } from "@/utils/cn";

/** Used before the header is measured, and if it is missing. */
const FALLBACK_NAV_BOTTOM = 76;

/** How far a pinned card stays alone on screen before the next one starts covering it. */
const READ_MIN = 320;
const READ_MAX = 640;

/**
 * The scroll length a card gets to itself: the room left under it when it is pinned, so the
 * next card sits at the bottom edge of the screen instead of leaving a gap, with a floor for
 * cards that already fill the viewport.
 */
function availableHeight(top: number, bottomRoom: number, vh: number) {
  return vh - top - bottomRoom - MIN_ROOM;
}

function readingDistance(panelHeight: number, top: number, bottomRoom: number, vh: number) {
  return Math.round(
    Math.min(READ_MAX, Math.max(READ_MIN, availableHeight(top, bottomRoom, vh) - panelHeight)),
  );
}

/**
 * The sticky deck: one layer per item, each pinned under the header and stepped down by
 * `STICKY_STEP` so the stack shows its edges, entering once as it comes into view.
 *
 * This is the home projects deck's mechanism, lifted out so any section can use the same
 * one instead of a lookalike: the top offset is measured from the real header and the
 * consent banner rather than guessed, and the entrance is a single IntersectionObserver
 * writing `data-entered` that the `deck-layer` rules in app.css animate.
 *
 * The deck pins only when every panel fits the space between the header and the bottom of
 * the viewport, and each layer then carries a reading spacer after its panel, so a card is
 * fully on screen for a screen of scrolling before the next card starts covering it. If any
 * panel is too tall for the viewport, nothing pins: the cards simply scroll past in order,
 * because a card that cannot be shown whole must never be covered part way through. Reduced
 * motion drops the reveal and the pinning, and the spacers with them.
 */
export function StickyDeck<T>({
  items,
  itemKey,
  renderPanel,
  className,
}: {
  items: readonly T[];
  itemKey: (item: T) => string;
  /** Rendered inside a `.deck-layer`; the panel itself carries `deck-panel`. */
  renderPanel: (item: T, index: number, count: number) => ReactNode;
  className?: string;
}) {
  const deck = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = deck.current;
    if (!root || !("IntersectionObserver" in window) || !("ResizeObserver" in window)) return;

    const cards = [...root.querySelectorAll<HTMLElement>(".deck-layer")];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.setAttribute("data-entered", "");
          reveal.unobserve(target);
        }
      },
      { rootMargin: "-50px 0px", threshold: 0 },
    );

    let frame = 0;
    // Measured, never guessed: the header shrinks once the page is scrolled and the consent
    // banner sits over the bottom of the viewport until it is answered.
    const measure = () => {
      frame = 0;
      const header = document.querySelector<HTMLElement>("header");
      const banner = document.querySelector<HTMLElement>("[data-consent-banner]");
      const navBottom = header ? header.getBoundingClientRect().bottom : FALLBACK_NAV_BOTTOM;
      const bottomRoom = banner
        ? Math.round(window.innerHeight - banner.getBoundingClientRect().top) + BANNER_GAP
        : 0;

      root.style.setProperty("--deck-top", `${pinnedTop(navBottom, 0)}px`);
      // A card is measured by its panel, not by its layer: the layer also carries the
      // reading spacer, which is scroll length, not card.
      const pins = !motion.matches;
      for (const [index, card] of cards.entries()) {
        const panel = card.querySelector<HTMLElement>(".deck-panel");
        const height = panel ? panel.offsetHeight : card.offsetHeight;
        const top = pinnedTop(navBottom, index);
        // A card taller than the space it has left can only be read in two passes: it scrolls
        // past in full first, then pins by its bottom edge, so its top is never hidden behind
        // the next card while it is still unread.
        const overflow = Math.max(0, height - availableHeight(top, bottomRoom, window.innerHeight));
        card.style.setProperty("--deck-overflow", `${overflow}px`);
        card.style.setProperty(
          "--deck-read",
          `${readingDistance(height, top, bottomRoom, window.innerHeight)}px`,
        );
        card.toggleAttribute("data-tall", overflow > 0);
        card.toggleAttribute("data-fits", pins);
      }
      root.toggleAttribute("data-pin", pins);
    };
    const scheduleMeasure = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    const resize = new ResizeObserver(scheduleMeasure);

    const updateMotion = () => {
      for (const card of cards) {
        if (motion.matches) {
          reveal.unobserve(card);
          card.removeAttribute("data-reveal");
        } else if (!card.hasAttribute("data-entered")) {
          card.setAttribute("data-reveal", "");
          reveal.observe(card);
        }
      }
    };

    updateMotion();
    measure();
    motion.addEventListener("change", () => {
      updateMotion();
      scheduleMeasure();
    });
    window.addEventListener("resize", scheduleMeasure);
    window.addEventListener("scroll", scheduleMeasure, { passive: true });
    // The banner appears a moment after mount, so measure once more after it lands.
    const settled = globalThis.setTimeout(measure, 900);
    const stopConsent = onConsentChange(scheduleMeasure);
    for (const card of cards) resize.observe(card);

    return () => {
      reveal.disconnect();
      resize.disconnect();
      stopConsent();
      globalThis.clearTimeout(settled);
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("scroll", scheduleMeasure);
      motion.removeEventListener("change", updateMotion);
    };
  }, [items]);

  return (
    <div ref={deck} className={cn("deck-root relative mx-auto space-y-8", className)}>
      {items.map((item, index) => (
        <div
          key={itemKey(item)}
          className="deck-layer"
          style={{
            top: `calc(var(--deck-top, 88px) + ${index * STICKY_STEP}px - var(--deck-overflow, 0px))`,
          }}
        >
          {renderPanel(item, index, items.length)}
          {/* Scroll length so this card is read before the next one covers it. The last
              card has nothing behind it, so it needs none. */}
          {index < items.length - 1 ? <div aria-hidden="true" className="deck-read" /> : null}
        </div>
      ))}
    </div>
  );
}
