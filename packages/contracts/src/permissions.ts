import type { AdminRole } from "./admin";

/** Shared permissions used by both the API enforcement and dashboard controls. */
export const PERMISSIONS = {
  "project:update": ["OWNER", "EDITOR"],
  "project:delete": ["OWNER"],
  "message:update": ["OWNER", "EDITOR"],
  "admin:manage": ["OWNER"],
  // Marketing content - the services catalogue, and later plan descriptions and contact
  // details. Prices and legal wording are deliberately not covered: they publish only with
  // the owner's approval, which the dashboard enforces separately.
  "content:update": ["OWNER", "EDITOR"],
} as const satisfies Record<string, readonly AdminRole[]>;

export type Permission = keyof typeof PERMISSIONS;

/** True when the role is allowed to perform the action. */
export function can(role: AdminRole, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly AdminRole[]).includes(role);
}
