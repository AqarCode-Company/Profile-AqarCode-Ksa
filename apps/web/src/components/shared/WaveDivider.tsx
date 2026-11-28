type WaveDividerProps = {
  /** "top" sits at the section's top edge, "bottom" at its bottom edge. */
  position?: "top" | "bottom";
  /** Tailwind text-* color class — the wave is painted with currentColor. */
  className?: string;
};

/* A single smooth sine that touches the section edge (no flat band/drop).
   Amplitude 18 in a 64-unit box; four quarter-waves with horizontal tangents
   at every join and at the tile seams, so the loop is seamless with no spike. */
const VIEW_H = 64;

/* Top: neighbor color dips down from the top edge (troughs touch y=0). */
const TOP_PATH =
  "M0,18 " +
  "C129.6,18 230.4,0 360,0 " +
  "C489.6,0 590.4,18 720,18 " +
  "C849.6,18 950.4,36 1080,36 " +
  "C1209.6,36 1310.4,18 1440,18 " +
  "L1440,0 L0,0 Z";

/* Bottom: neighbor color rises up from the bottom edge (troughs touch y=64). */
const BOTTOM_PATH =
  "M0,46 " +
  "C129.6,46 230.4,64 360,64 " +
  "C489.6,64 590.4,46 720,46 " +
  "C849.6,46 950.4,28 1080,28 " +
  "C1209.6,28 1310.4,46 1440,46 " +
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
