/** Roles the dashboard can act as, mirroring the database enum. */
export const adminRoles = ["OWNER", "EDITOR", "VIEWER"] as const;

export type AdminRole = (typeof adminRoles)[number];

/** The signed-in admin as the session resolves them. Never carries the password hash. */
export interface AdminIdentity {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: AdminRole;
}
