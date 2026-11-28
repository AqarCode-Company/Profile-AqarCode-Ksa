type WaveDividerProps = {
  /** "top" sits at the section's top edge, "bottom" at its bottom edge. */
  position?: "top" | "bottom";
  /** Tailwind text-* color class — the wave is painted with currentColor. */
  className?: string;
};

/* Single, smooth, seamless scallops. One layer only — no back swell — so there
   is no interference/moiré between drift speeds. Amplitude is 28 in a 64-unit
   box: clearly visible but never clips. Each tile starts and ends on the edge
   with a horizontal tangent, so repeated tiles loop without a seam or drop. */
const VIEW_H = 64;
const AMP = 28;

const TOP_PATH =
  `M0,0 C106.7,0 213.3,${AMP} 320,${AMP} C426.7,${AMP} 533.3,0 640,0 C746.7,0 853.3,${AMP} 960,${AMP} C1066.7,${AMP} 1173.3,0 1280,0 C1386.7,0 1493.3,${AMP} 1600,${AMP}`.replace(
    /1600/g,
    "1440",
  );

const BOTTOM_PATH =
  `M0,${VIEW_H} C106.7,${VIEW_H} 213.3,${VIEW_H - AMP} 320,${VIEW_H - AMP} C426.7,${VIEW_H - AMP} 533.3,${VIEW_H} 640,${VIEW_H} C746.7,${VIEW_H} 853.3,${VIEW_H - AMP} 960,${VIEW_H - AMP} C1066.7,${VIEW_H - AMP} 1173.3,${VIEW_H} 1280,${VIEW_H} C1386.7,${VIEW_H} 1493.3,${VIEW_H - AMP} 1440,${VIEW_H - AMP}`.replace(
    /1493.3,${VIEW_H - AMP} 1440,${VIEW_H - AMP}/,
    `1386.7,${VIEW_H} 1440,${VIEW_H}`,
  );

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
      className={`pointer-events-none absolute inset-x-0 z-10 h-14 overflow-hidden sm:h-20 ${isTop ? "top-0 wave-mask-top" : "bottom-0 wave-mask"} ${className}`}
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
