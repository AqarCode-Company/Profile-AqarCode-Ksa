"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

type TooltipProps = {
  label: string;
  side?: "top" | "bottom" | "start" | "end";
  children: ReactNode;
  className?: string;
};

const sideClasses: Record<NonNullable<TooltipProps["side"]>, string> = {
  top: "left-1/2 -translate-x-1/2 bottom-full mb-2",
  bottom: "left-1/2 -translate-x-1/2 top-full mt-2",
  start: "right-full top-1/2 -translate-y-1/2 me-2",
  end: "left-full top-1/2 -translate-y-1/2 ms-2",
};

export function Tooltip({ label, side = "top", children, className }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const triggerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open || side !== "top" || !triggerRef.current) {
      setFlipped(false);
      return;
    }
    const rect = triggerRef.current.getBoundingClientRect();
    setFlipped(rect.top < 8 + 28);
  }, [open, side]);

  const resolvedSide = side === "top" && flipped ? "bottom" : side;

  return (
    <span
      ref={triggerRef}
      className={cn("group relative inline-flex", className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      <span
        role="tooltip"
        aria-hidden={!open}
        className={cn(
          "tooltip-bubble pointer-events-none absolute z-[60] max-w-[calc(100vw-16px)] whitespace-nowrap rounded-md border border-[var(--edge-line)] bg-card px-2.5 py-1 text-[0.68rem] font-medium tracking-[0.08em] text-foreground shadow-[var(--shadow-soft)] transition-opacity duration-150",
          open ? "opacity-100" : "opacity-0",
          sideClasses[resolvedSide],
        )}
      >
        {label}
      </span>
    </span>
  );
}
