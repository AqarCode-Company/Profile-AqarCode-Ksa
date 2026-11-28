import { HeadContent, Scripts, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { themeInitScript } from "@/app/config/theme";
import { I18nProvider } from "@/i18n/context";
import { localeFromPath } from "@/i18n/locales";

import arabicFont from "@fontsource-variable/readex-pro/files/readex-pro-arabic-wght-normal.woff2?url";
import latinFont from "@fontsource-variable/readex-pro/files/readex-pro-latin-wght-normal.woff2?url";
import displayFont from "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url";

const fontPreloads = {
  en: [latinFont, displayFont],
  ar: [arabicFont, latinFont],
} as const;

export function RootShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const locale = localeFromPath(pathname);
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <I18nProvider locale={locale}>
      <html lang={locale} dir={dir} suppressHydrationWarning>
        <head>
          {/* React promotes the high-priority hero <img> to a head preload itself. */}
          {/* Only the active script's variable subset is fetched on first load. */}
          {fontPreloads[locale].map((href) => (
            <link
              key={href}
              rel="preload"
              as="font"
              type="font/woff2"
              href={href}
              crossOrigin="anonymous"
            />
          ))}
          <HeadContent />
          <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        </head>
        <body>
          {children}
          <Scripts />
        </body>
      </html>
    </I18nProvider>
  );
}
