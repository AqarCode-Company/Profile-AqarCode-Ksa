"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { SESSION_COOKIE, apiFetch, sessionToken } from "@/lib/api";
import { errorLabel } from "@/lib/labels";

export interface LoginState {
  readonly error?: string;
}

interface LoginAnswer {
  readonly ok: boolean;
  readonly token?: string;
  readonly error?: string;
}

/** The password never reaches the browser again: the token goes into an httpOnly cookie. */
export async function signIn(_previous: LoginState, formData: FormData): Promise<LoginState> {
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
  store.set(SESSION_COOKIE, result.data.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect("/overview");
}

/** Ends the session on the API too, so the token cannot be replayed. */
export async function signOutAction(): Promise<void> {
  const token = await sessionToken();
  if (token) await apiFetch("/admin/logout", { method: "POST", token });

  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/login");
}
