import { headers } from "next/headers";

import { themeInitScript } from "@/app/config/theme";
import { NotFoundPage } from "@/app/layouts/NotFoundPage";
import { I18nProvider } from "@/i18n/context";
import { DEFAULT_LOCALE, direction, isLocale, type Locale } from "@/i18n/locales";
import { ar, en } from "@/i18n/dictionaries";

import "@/styles/app.css";

/**
 * The 404 for a path that matches no route at all - including `/ar/typo`, which has no route
 * params to tell this component what the visitor was reading. `middleware.ts` works the
 * locale out from the path and passes it on a request header, so the page can be Arabic and
 * right-to-left rather than English in every case.
 */
async function currentLocale(): Promise<Locale> {
  const headerList = await headers();
  const passed = headerList.get("x-aq-locale");
  return isLocale(passed) ? passed : DEFAULT_LOCALE;
}

export async function generateMetadata() {
  const locale = await currentLocale();
  const copy = (locale === "ar" ? ar : en).errors;

  return {
    title: copy.notFoundTitle,
    description: copy.notFoundBody,
    robots: { index: false, follow: false },
  };
}

export default async function RootNotFound() {
  const locale = await currentLocale();

  return (
    <html lang={locale} dir={direction(locale)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <I18nProvider locale={locale}>
          <NotFoundPage />
        </I18nProvider>
      </body>
    </html>
  );
}
