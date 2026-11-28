import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

type TooltipProps = {
  /** Text shown in the tooltip. */
  label: string;
  /** Where the tooltip appears relative to the trigger. */
  side?: "top" | "bottom" | "start" | "end";
  children: ReactNode;
  className?: string;
};

const sideClasses: Record<NonNullable<TooltipProps["side"]>, string> = {
  top: "bottom-full start-1/2 -translate-x-1/2 mb-2",
  bottom: "top-full start-1/2 -translate-x-1/2 mt-2",
  start: "end-full top-1/2 -translate-y-1/2 me-2",
  end: "start-full top-1/2 -translate-y-1/2 ms-2",
};

/**
 * Reusable, dependency-free tooltip. Pure CSS (hover/focus) so it works in
 * both LTR and RTL via logical properties. Styles live in app.css (.tooltip-bubble).
 */
export function Tooltip({ label, side = "top", children, className }: TooltipProps) {
  return (
    <span className={cn("group relative inline-flex", className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          "tooltip-bubble pointer-events-none absolute z-50 whitespace-nowrap rounded-md border border-[var(--edge-line)] bg-card px-2.5 py-1 text-[0.68rem] font-medium tracking-[0.08em] text-foreground opacity-0 shadow-[var(--shadow-soft)] transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100",
          sideClasses[side],
        )}
      >
        {label}
      </span>
    </span>
  );
}
