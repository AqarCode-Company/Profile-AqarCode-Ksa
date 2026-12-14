"use client";

import { usePathname } from "next/navigation";

import { themeInitScript } from "@/app/config/theme";
import { ErrorPage } from "@/app/layouts/ErrorPage";
import { I18nProvider } from "@/i18n/context";
import { DEFAULT_LOCALE, direction, isLocale } from "@/i18n/locales";

import "@/styles/app.css";

/**
 * The boundary for a failure that takes the whole page down. It replaces the root layout, so
 * it brings its own <html> - and it used to bring an unlocalized one: a 500 under /ar came
 * back with no lang and no dir at all, which reads as English, left to right, to a screen
 * reader and to the browser's font and hyphenation choices.
 *
 * The locale comes from the path, which is the one place it is still true once the layout is
 * gone. If even that is unavailable the default applies, and the page says so by being English.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname() ?? "/";
  const segment = pathname.split("/")[1];
  const locale = isLocale(segment) ? segment : DEFAULT_LOCALE;

  return (
    <html lang={locale} dir={direction(locale)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <I18nProvider locale={locale}>
          <ErrorPage error={error} reset={reset} />
        </I18nProvider>
      </body>
    </html>
  );
}
