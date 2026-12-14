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
  icon,
  disabled = false,
  title,
}: {
  readonly children: ReactNode;
  readonly pendingLabel?: string;
  readonly variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  readonly size?: "sm" | "md";
  readonly className?: string;
  /** Shown before the label. */
  readonly icon?: ReactNode | undefined;
  /** A rule the caller already knows, such as a publish that would be refused. */
  readonly disabled?: boolean;
  readonly title?: string | undefined;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      title={title}
      className={buttonClass(variant, size, className)}
    >
      {pending ? (
        (pendingLabel ?? "جارٍ…")
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </button>
  );
}
