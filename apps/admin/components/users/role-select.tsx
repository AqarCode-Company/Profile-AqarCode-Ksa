"use client";

import type { AdminRole } from "@ms-realestate/contracts";
import { useState, useTransition } from "react";

import { setUserRoleAction } from "@/app/actions/users";
import { roleLabel } from "@/lib/labels";

/** Changing a role saves the moment it is picked; there is nothing else to fill in. */
export function RoleSelect({
  id,
  role,
  disabled,
}: {
  readonly id: string;
  readonly role: AdminRole;
  readonly disabled: boolean;
}) {
  const [value, setValue] = useState<AdminRole>(role);
  const [pending, startTransition] = useTransition();

  return (
    <select
      value={value}
      disabled={disabled || pending}
      aria-label="الصلاحية"
      onChange={(event) => {
        const next = event.target.value as AdminRole;
        setValue(next);
        startTransition(() => {
          void setUserRoleAction(id, next);
        });
      }}
      className="h-9 cursor-pointer rounded-full border border-border bg-background px-3 text-xs text-foreground transition-opacity focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none disabled:opacity-50"
    >
      <option value="EDITOR">{roleLabel.EDITOR}</option>
      <option value="OWNER">{roleLabel.OWNER}</option>
    </select>
  );
}
