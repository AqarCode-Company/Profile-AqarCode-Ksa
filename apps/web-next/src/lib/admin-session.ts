import { cookies } from "next/headers";

import { SESSION_COOKIE, resolveSession } from "./auth";

/** Reads the admin behind the current request, or null. Server-only. */
export async function getCurrentAdmin() {
  const store = await cookies();
  return resolveSession(store.get(SESSION_COOKIE)?.value);
}
