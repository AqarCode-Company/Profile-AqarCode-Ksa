"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

const MAX_DEGREES = 5;

/**
 * The portrait's pointer tilt, kept as its own small island so the rest of the storyboard can
 * be server-rendered. Writes the two rotation custom properties straight onto the element
 * instead of holding state, so moving the pointer never re-renders anything.
 */
export function PortraitTilt({ children }: { readonly children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    const element = ref.current;
    if (!element) return;
    const box = element.getBoundingClientRect();
    const x = ((event.clientY - box.top) / box.height - 0.5) * -2 * MAX_DEGREES;
    const y = ((event.clientX - box.left) / box.width - 0.5) * 2 * MAX_DEGREES;
    element.style.setProperty("--tilt-x", `${x.toFixed(2)}deg`);
    element.style.setProperty("--tilt-y", `${y.toFixed(2)}deg`);
  };

  const handleLeave = () => {
    const element = ref.current;
    if (!element) return;
    element.style.removeProperty("--tilt-x");
    element.style.removeProperty("--tilt-y");
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="storyboard-tilt relative overflow-hidden rounded-3xl border border-border bg-secondary"
    >
      {children}
    </div>
  );
}
