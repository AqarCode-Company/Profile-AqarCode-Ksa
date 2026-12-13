import type { AdminIdentity } from "@ms-realestate/contracts";
import { redirect } from "next/navigation";

import { apiFetch, sessionToken } from "./api";

interface SessionAnswer {
  readonly ok: boolean;
  readonly admin?: AdminIdentity;
}

/** The admin behind this request, or null. Never throws on an unreachable API. */
export async function currentAdmin(): Promise<AdminIdentity | null> {
  const token = await sessionToken();
  if (!token) return null;

  const result = await apiFetch<SessionAnswer>("/admin/session", { token });
  return result.ok && result.data?.admin ? result.data.admin : null;
}

/** Every dashboard page starts here: no session, no page. */
export async function requireAdmin(): Promise<AdminIdentity> {
  const admin = await currentAdmin();
  if (!admin) redirect("/login");
  return admin;
}
