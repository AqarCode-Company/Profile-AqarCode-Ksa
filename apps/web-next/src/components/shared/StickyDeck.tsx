"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { onConsentChange } from "@/features/consent/consent";
import { BANNER_GAP, STICKY_STEP, fitsViewport, pinnedTop } from "@/lib/deck-layout";
import { cn } from "@/utils/cn";

/** Used before the header is measured, and if it is missing. */
const FALLBACK_NAV_BOTTOM = 76;

/**
 * The sticky deck: one layer per item, each pinned under the header and stepped down by
 * `STICKY_STEP` so the stack shows its edges, entering once as it comes into view.
 *
 * This is the home projects deck's mechanism, lifted out so any section can use the same
 * one instead of a lookalike: the top offset is measured from the real header and the
 * consent banner rather than guessed, a layer only pins when its whole height fits between
 * them, and the entrance is a single IntersectionObserver writing `data-entered` that the
 * `deck-layer` rules in app.css animate. Reduced motion drops the reveal and the pinning.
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
      for (const [index, card] of cards.entries()) {
        card.toggleAttribute(
          "data-fits",
          fitsViewport(
            card.offsetHeight,
            pinnedTop(navBottom, index),
            bottomRoom,
            window.innerHeight,
          ),
        );
      }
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
    motion.addEventListener("change", updateMotion);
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
    <div ref={deck} className={cn("relative mx-auto space-y-8", className)}>
      {items.map((item, index) => (
        <div
          key={itemKey(item)}
          className="deck-layer"
          style={{ top: `calc(var(--deck-top, 88px) + ${index * STICKY_STEP}px)` }}
        >
          {renderPanel(item, index, items.length)}
        </div>
      ))}
    </div>
  );
}
