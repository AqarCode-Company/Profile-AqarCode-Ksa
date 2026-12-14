import { NextRequest, NextResponse } from "next/server";

import { CONTENT_PREVIEW_COOKIE } from "@/lib/content-preview";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const requested = request.nextUrl.searchParams.get("next") ?? "";
  const safePath = /^\/(ar|en)\/(services|contact|pricing\/(starter|mid|expanded|custom))$/.test(
    requested,
  )
    ? requested
    : "/ar";
  const response = NextResponse.redirect(new URL(safePath, request.url), 303);
  response.cookies.set(CONTENT_PREVIEW_COOKIE, "", {
    httpOnly: true,
    secure: process.env["NODE_ENV"] === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
