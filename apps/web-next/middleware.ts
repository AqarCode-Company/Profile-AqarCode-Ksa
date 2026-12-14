import { NextResponse, type NextRequest } from "next/server";

import { DEFAULT_LOCALE, isLocale, negotiateLocale } from "@/i18n/locales";

/**
 * One rule for the locale, in one place.
 *
 * Every public page lives under `/en` or `/ar`. Two things need the locale before a route
 * runs, and both used to be ad hoc:
 *
 *  - An unprefixed path. `/` negotiated and redirected, but `/pricing` and `/about` answered
 *    404, so the same visitor got two different behaviours from one rule that only half
 *    existed. Every unprefixed path now negotiates and redirects, keeping its own path.
 *  - A path that matches nothing under a locale. Next renders the root `not-found` for it,
 *    and that component has no route params, so it used to fall back to English. This
 *    middleware passes the locale it worked out on a request header, and `app/not-found.tsx`
 *    reads it: an Arabic visitor who mistypes a URL gets an Arabic, right-to-left page.
 */
export function middleware(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;
  const segment = pathname.split("/")[1];

  if (!isLocale(segment)) {
    const locale = negotiateLocale(request.headers.get("accept-language")) ?? DEFAULT_LOCALE;
    const target = new URL(`/${locale}${pathname === "/" ? "" : pathname}${search}`, request.url);
    return NextResponse.redirect(target, 307);
  }

  const headers = new Headers(request.headers);
  headers.set("x-aq-locale", segment);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Pages only: assets, the API routes and Next's own files negotiate nothing.
  matcher: ["/((?!_next/static|_next/image|images|favicon.ico|api|robots.txt|sitemap.xml).*)"],
};
