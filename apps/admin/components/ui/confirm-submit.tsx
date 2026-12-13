"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

import { buttonClass } from "./button";

/** A submit button that asks first, because deleting a project has no undo. */
export function ConfirmSubmit({
  message,
  children,
  variant = "danger",
  size = "sm",
  className,
}: {
  readonly message: string;
  readonly children: ReactNode;
  readonly variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  readonly size?: "sm" | "md";
  readonly className?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
      className={buttonClass(variant, size, className)}
    >
      {pending ? "جارٍ…" : children}
    </button>
  );
}
