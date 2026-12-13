"use client";

type WaveDividerProps = {
  /** "top" sits at the section's top edge, "bottom" at its bottom edge. */
  position?: "top" | "bottom";
  /** Tailwind text-* color class — the wave is painted with currentColor. */
  className?: string;
};

/* A single smooth sine: one svg, two identical periods (period 1440 in a 2880
   viewBox), animated by exactly one period so the loop is seamless. */
const VIEW_W = 2880;
const VIEW_H = 64;

/* Bottom divider: fill from the wavy curve down to the bottom edge. */
const BOTTOM_PATH =
  "M0,32 C240,12 480,12 720,32 S1200,52 1440,32 " +
  "C1680,12 1920,12 2160,32 S2640,52 2880,32 " +
  "L2880,64 L0,64 Z";

/* Top divider: mirror vertically (fill from the wavy curve up to the top edge). */
const TOP_PATH =
  "M0,32 C240,52 480,52 720,32 S1200,12 1440,32 " +
  "C1680,52 1920,52 2160,32 S2640,12 2880,32 " +
  "L2880,0 L0,0 Z";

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
      className={`pointer-events-none absolute inset-x-0 z-10 h-10 overflow-hidden sm:h-12 ${
        isTop ? "-top-px" : "-bottom-px"
      } ${className}`}
    >
      <span
        dir="ltr"
        className="wave-drift absolute left-0 top-0 flex h-full w-[200%]"
        style={{
          willChange: "transform",
          backfaceVisibility: "hidden",
        }}
      >
        <svg
          className="h-full w-full shrink-0"
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="none"
          fill="currentColor"
          style={{ shapeRendering: "geometricPrecision" }}
        >
          <path d={path} />
        </svg>
      </span>
    </span>
  );
}
