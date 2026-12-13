import { NextResponse, type NextRequest } from "next/server";

import { negotiateLocale } from "@/i18n/locales";

/**
 * `/` is a negotiation-only entry point; content always lives at `/en` or `/ar`.
 * Replaces the TanStack Start server function that did the same negotiation.
 */
export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const locale = negotiateLocale(request.headers.get("accept-language"));
  return NextResponse.redirect(new URL(`/${locale}`, request.url), 307);
}
