import { NextResponse } from "next/server";

import { SESSION_COOKIE, apiFetch } from "@/lib/api";

interface LoginAnswer {
  readonly ok: boolean;
  readonly token?: string;
  readonly error?: string;
}

/** The password never reaches the browser again: the token goes into an httpOnly cookie. */
export async function POST(request: Request): Promise<NextResponse> {
  const form = await request.formData();
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");

  const result = await apiFetch<LoginAnswer>("/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (!result.ok || !result.data?.token) {
    return NextResponse.redirect(new URL("/login?failed=1", request.url), { status: 303 });
  }

  const response = NextResponse.redirect(new URL("/projects", request.url), { status: 303 });
  response.cookies.set(SESSION_COOKIE, result.data.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
