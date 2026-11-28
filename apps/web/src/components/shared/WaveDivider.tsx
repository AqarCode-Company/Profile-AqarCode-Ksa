type WaveDividerProps = {
  /** "top" sits at the section's top edge, "bottom" at its bottom edge. */
  position?: "top" | "bottom";
  /** Tailwind text-* color class — the wave is painted with currentColor. */
  className?: string;
};

/* Shallow rolling sine: ±8 around y=55, built from cubic segments whose
   controls are horizontal at every join. The first and last points are also at
   y=55 with a horizontal tangent, so the two repeated tiles loop without a
   seam, spike or sudden drop. Floor sits at y=110; the visible band stays slim. */
const VIEW_H = 110;
const PATH =
  "M0,55 " +
  "C80,55 160,47 240,47 " +
  "C320,47 400,55 480,55 " +
  "C560,55 640,63 720,63 " +
  "C800,63 880,55 960,55 " +
  "C1040,55 1120,47 1200,47 " +
  "C1280,47 1360,55 1440,55 " +
  "L1440,110 L0,110 Z";

/**
 * Layered SVG wave that blends a section edge into the neighbouring surface.
 * Colors come from semantic tokens via currentColor so both themes stay correct.
 */
export function WaveDivider({ position = "bottom", className = "" }: WaveDividerProps) {
  const isTop = position === "top";

  return (
    <span
      aria-hidden="true"
      className={`wave-mask pointer-events-none absolute inset-x-0 z-10 h-16 overflow-hidden sm:h-24 ${
        isTop ? "top-0 rotate-180" : "bottom-0"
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
          <path d={PATH} />
        </svg>
        <svg
          className="h-full w-1/2 shrink-0"
          viewBox={`0 0 1440 ${VIEW_H}`}
          preserveAspectRatio="none"
          fill="currentColor"
        >
          <path d={PATH} />
        </svg>
      </span>

      {/* Front swell: solid edge that meets the adjacent section.
          No hard translate offset — the back layer feathers behind it. */}
      <span className="wave-drift absolute inset-y-0 start-0 flex w-[200%]">
        <svg
          className="h-full w-1/2 shrink-0"
          viewBox={`0 0 1440 ${VIEW_H}`}
          preserveAspectRatio="none"
          fill="currentColor"
        >
          <path d={PATH} />
        </svg>
        <svg
          className="h-full w-1/2 shrink-0"
          viewBox={`0 0 1440 ${VIEW_H}`}
          preserveAspectRatio="none"
          fill="currentColor"
        >
          <path d={PATH} />
        </svg>
      </span>
    </span>
  );
}
