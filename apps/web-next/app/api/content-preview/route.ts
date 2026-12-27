import { createHash, randomBytes } from "node:crypto";

import { NextRequest, NextResponse } from "next/server";

import { contentSource, postContentJson } from "@/lib/content-source";
import { CONTENT_PREVIEW_COOKIE } from "@/lib/content-preview";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const hash = (value: string) => createHash("sha256").update(value).digest("hex");

function target(type: string, id: string): string | null {
  if (type === "SERVICE") return "/ar/services";
  if (type === "CONTACT_DETAILS" && id === "site") return "/ar/contact";
  if (type === "PLAN" && ["starter", "mid", "expanded", "custom"].includes(id)) {
    return `/ar/pricing/${id}`;
  }
  return null;
}

function noStore(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

/** Atomically exchanges a single-use query token for an expiring, HttpOnly preview cookie. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const token = request.nextUrl.searchParams.get("token");
  if (!token || token.length < 32 || token.length > 128) {
    return noStore(NextResponse.redirect(new URL("/ar", request.url), 303));
  }

  if (contentSource() === "api") {
    try {
      // The API claims the token and mints the session; the cookie and the destination stay here.
      const redeemed = await postContentJson<{
        session: string;
        contentType: string;
        contentId: string;
        expiresAt: string;
      }>("/content-preview/sessions", { token });

      const path = target(redeemed.contentType, redeemed.contentId);
      const expires = new Date(redeemed.expiresAt);
      if (!path || Number.isNaN(expires.getTime()) || expires.getTime() <= Date.now()) {
        return noStore(NextResponse.redirect(new URL("/ar", request.url), 303));
      }

      const response = noStore(NextResponse.redirect(new URL(path, request.url), 303));
      response.cookies.set(CONTENT_PREVIEW_COOKIE, redeemed.session, {
        httpOnly: true,
        secure: process.env["NODE_ENV"] === "production",
        sameSite: "lax",
        path: "/",
        expires,
        maxAge: Math.max(1, Math.floor((expires.getTime() - Date.now()) / 1000)),
      });
      return response;
    } catch {
      return noStore(NextResponse.redirect(new URL("/ar", request.url), 303));
    }
  }

  const now = new Date();
  const sessionToken = randomBytes(32).toString("base64url");
  const sessionTokenHash = hash(sessionToken);
  try {
    const exchanged = await prisma.contentPreviewToken.updateMany({
      where: {
        tokenHash: hash(token),
        sessionTokenHash: null,
        redeemedAt: null,
        expiresAt: { gt: now },
      },
      data: { sessionTokenHash, redeemedAt: now },
    });
    if (exchanged.count !== 1) {
      return noStore(NextResponse.redirect(new URL("/ar", request.url), 303));
    }

    const grant = await prisma.contentPreviewToken.findUnique({ where: { sessionTokenHash } });
    const path = grant ? target(grant.contentType, grant.contentId) : null;
    if (!grant || !path || grant.expiresAt.getTime() <= Date.now()) {
      return noStore(NextResponse.redirect(new URL("/ar", request.url), 303));
    }

    const response = noStore(NextResponse.redirect(new URL(path, request.url), 303));
    response.cookies.set(CONTENT_PREVIEW_COOKIE, sessionToken, {
      httpOnly: true,
      secure: process.env["NODE_ENV"] === "production",
      sameSite: "lax",
      path: "/",
      expires: grant.expiresAt,
      maxAge: Math.max(1, Math.floor((grant.expiresAt.getTime() - Date.now()) / 1000)),
    });
    return response;
  } catch {
    return noStore(NextResponse.redirect(new URL("/ar", request.url), 303));
  }
}
