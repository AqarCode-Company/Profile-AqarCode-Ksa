import type { AdminRole } from "@prisma/client";

/**
 * What each admin role may do. Reads are open to any signed-in admin; the
 * mutations below are the ones that change data or other accounts.
 */
export const PERMISSIONS = {
  "project:update": ["OWNER", "EDITOR"],
  "project:delete": ["OWNER"],
  "message:update": ["OWNER", "EDITOR"],
  "admin:manage": ["OWNER"],
} as const satisfies Record<string, readonly AdminRole[]>;

export type Permission = keyof typeof PERMISSIONS;

/** True when the role is allowed to perform the action. */
export function can(role: AdminRole, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly AdminRole[]).includes(role);
}
