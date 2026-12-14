"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { SESSION_COOKIE, apiFetch, sessionToken } from "@/lib/api";
import { errorLabel } from "@/lib/labels";
import { isSameOrigin } from "@/lib/origin";
import { sessionCookieOptions } from "@/lib/session-cookie";

export interface LoginState {
  readonly error?: string;
}

interface LoginAnswer {
  readonly ok: boolean;
  readonly token?: string;
  readonly error?: string;
}

/**
 * A Server Action can be invoked by a POST from any page, so the origin is checked here as
 * well as by the framework before anything else happens.
 */
async function sameOriginRequest(): Promise<boolean> {
  const headerList = await headers();
  return isSameOrigin(headerList.get("origin"), headerList.get("host"));
}

/** The password never reaches the browser again: the token goes into an httpOnly cookie. */
export async function signIn(_previous: LoginState, formData: FormData): Promise<LoginState> {
  if (!(await sameOriginRequest())) return { error: errorLabel("request_rejected") };

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: errorLabel("credentials_required") };

  const result = await apiFetch<LoginAnswer>("/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (!result.ok || !result.data?.token) {
    return { error: errorLabel(result.failure ?? "invalid_credentials") };
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, result.data.token, sessionCookieOptions());

  redirect("/overview");
}

/** Ends the session on the API too, so the token cannot be replayed. */
export async function signOutAction(): Promise<void> {
  if (!(await sameOriginRequest())) return;

  const token = await sessionToken();
  const result = token ? await apiFetch("/admin/logout", { method: "POST", token }) : null;

  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect(result && !result.ok ? "/login?session_revocation_failed=1" : "/login");
}
