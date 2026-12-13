"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

import { buttonClass } from "./button";

/** A submit button that knows its own form is in flight. */
export function SubmitButton({
  children,
  pendingLabel,
  variant = "primary",
  size = "md",
  className,
}: {
  readonly children: ReactNode;
  readonly pendingLabel?: string;
  readonly variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  readonly size?: "sm" | "md";
  readonly className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={buttonClass(variant, size, className)}>
      {pending ? (pendingLabel ?? "جارٍ…") : children}
    </button>
  );
}
