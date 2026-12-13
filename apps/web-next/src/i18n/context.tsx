"use client";

import { useMemo, type ReactNode } from "react";

import { getDictionary } from "./index";
import { I18nContext } from "./i18n-context";
import { direction, type Locale } from "./locales";

/** Static dictionaries keep translation free of runtime lookups, Suspense and extra requests. */
export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo(
    () => ({ locale, dir: direction(locale), t: getDictionary(locale) }),
    [locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
