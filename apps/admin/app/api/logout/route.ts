import { NextResponse } from "next/server";

import { SESSION_COOKIE, apiFetch, sessionToken } from "@/lib/api";

export async function POST(request: Request): Promise<NextResponse> {
  const token = await sessionToken();
  if (token) {
    await apiFetch("/admin/logout", { method: "POST", token });
  }

  const response = NextResponse.redirect(new URL("/login", request.url), { status: 303 });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
