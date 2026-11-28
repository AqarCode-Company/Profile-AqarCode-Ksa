type WaveDividerProps = {
  /** "top" sits at the section's top edge, "bottom" at its bottom edge. */
  position?: "top" | "bottom";
  /** Tailwind text-* color class — the wave is painted with currentColor. */
  className?: string;
};

/* Edge-touching scallops. Each tile starts and ends on the section edge with a
   horizontal tangent, so repeated tiles loop without a seam, spike or flat
   band. Amplitude is ±18 in a 64-unit box: soft, but still legible. */
const VIEW_H = 64;

/** Previous-section color hangs from the top edge; primary color starts immediately below. */
const TOP_PATH =
  "M0,0 " +
  "C120,0 240,18 360,18 " +
  "C480,18 600,0 720,0 " +
  "C840,0 960,18 1080,18 " +
  "C1200,18 1320,0 1440,0 Z";

/** Next-section color rises from the bottom edge; no solid strip above the curve. */
const BOTTOM_PATH =
  "M0,64 " +
  "C120,64 240,46 360,46 " +
  "C480,46 600,64 720,64 " +
  "C840,64 960,46 1080,46 " +
  "C1200,46 1320,64 1440,64 Z";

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
      className={`pointer-events-none absolute inset-x-0 z-10 h-10 overflow-hidden sm:h-14 ${
        isTop ? "top-0 wave-mask-top" : "bottom-0 wave-mask"
      } ${className}`}
    >
      {/* Back swell: softer and slower in the same direction, so the layers
          never cross into a sudden step. */}
      <span className="wave-drift-slow absolute inset-y-0 start-0 flex w-[200%] opacity-20 blur-[1.5px]">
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

      {/* Front swell: the solid edge that meets the adjacent section. */}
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
