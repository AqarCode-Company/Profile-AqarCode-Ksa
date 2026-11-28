type WaveDividerProps = {
  /** "top" sits at the section's top edge, "bottom" at its bottom edge. */
  position?: "top" | "bottom";
  /** Tailwind text-* color class — the wave is painted with currentColor. */
  className?: string;
};

/* A single smooth sine wave. The flat side sits on the section boundary (hidden
   by overflow) and the wavy side dips into the neighbouring section, so there
   is no flat band, no drop and no sharp cusp. Four quarter-waves with
   horizontal tangents at every join and tile seam → seamless loop. */
const VIEW_H = 64;

/* Top: flat top edge (hidden), wavy bottom dipping down (center 30, amp 18). */
const TOP_PATH =
  "M0,30 " +
  "C129.6,30 230.4,12 360,12 " +
  "C489.6,12 590.4,30 720,30 " +
  "C849.6,30 950.4,48 1080,48 " +
  "C1209.6,48 1310.4,30 1440,30 " +
  "L1440,0 L0,0 Z";

/* Bottom: wavy top rising up, flat bottom edge (hidden) (center 30, amp 18). */
const BOTTOM_PATH =
  "M0,30 " +
  "C129.6,30 230.4,48 360,48 " +
  "C489.6,48 590.4,30 720,30 " +
  "C849.6,30 950.4,12 1080,12 " +
  "C1209.6,12 1310.4,30 1440,30 " +
  "L1440,64 L0,64 Z";

/**
 * Layered SVG wave that blends a section edge into the neighbouring surface.
 * Colors come from semantic tokens via currentColor so both themes stay correct.
 */
export function WaveDivider({ position = "bottom", className = "" }: WaveDividerProps) {
  const isTop = position === "top";
  const path = isTop ? TOP_PATH : BOTTOM_PATH;

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 z-10 h-10 overflow-hidden sm:h-12 ${isTop ? "top-0" : "bottom-0"} ${className}`}
    >
      <span className="wave-drift absolute inset-y-0 start-0 flex w-[200%]">
        <svg
          className="h-full w-1/2 shrink-0"
          viewBox={`0 0 1440 ${VIEW_H}`}
          preserveAspectRatio="none"
          fill="currentColor"
        >
          <path d={path} />
        </svg>
        <svg
          className="h-full w-1/2 shrink-0"
          viewBox={`0 0 1440 ${VIEW_H}`}
          preserveAspectRatio="none"
          fill="currentColor"
        >
          <path d={path} />
        </svg>
      </span>
    </span>
  );
}
