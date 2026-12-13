import type { ReactNode } from "react";

import { cn } from "@/utils/cn";

import { WaveDivider } from "./WaveDivider";

/**
 * The studio's inverted surface: the mint primary with the ink foreground, the grid texture,
 * a soft glow, and the drifting wave at the edges that lifts the band out of the dark page.
 *
 * Every band on the site is built from this component rather than from copied classes, so the
 * surface, the wave and the padding cannot drift apart between sections. `waves` decides which
 * edges wave: a band that stands alone between dark sections waves at both ends.
 */
export function Band({
  id,
  children,
  waves = "both",
  className,
}: {
  id: string;
  children: ReactNode;
  waves?: "both" | "top" | "bottom" | "none";
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "relative scroll-mt-24 overflow-hidden bg-primary px-4 pt-24 pb-20 text-primary-foreground sm:pt-32 sm:pb-28",
        className,
      )}
    >
      {waves === "both" || waves === "top" ? (
        <WaveDivider position="top" className="text-background" />
      ) : null}
      <span
        aria-hidden="true"
        className="grid-paper-lg pointer-events-none absolute inset-0 opacity-[0.5]"
      />
      <span
        aria-hidden="true"
        className="float-soft pointer-events-none absolute -top-24 start-[33%] size-[26rem] rounded-full bg-accent/12 blur-3xl"
      />
      <div className="relative mx-auto max-w-6xl">{children}</div>
      {waves === "both" || waves === "bottom" ? (
        <WaveDivider position="bottom" className="text-background" />
      ) : null}
    </section>
  );
}
