import { themeInitScript } from "@/app/config/theme";
import { NotFoundPage } from "@/app/layouts/NotFoundPage";
import { I18nProvider } from "@/i18n/context";
import { DEFAULT_LOCALE, direction } from "@/i18n/locales";

import "@/styles/app.css";

export default function RootNotFound() {
  return (
    <html lang={DEFAULT_LOCALE} dir={direction(DEFAULT_LOCALE)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <I18nProvider locale={DEFAULT_LOCALE}>
          <NotFoundPage />
        </I18nProvider>
      </body>
    </html>
  );
}
