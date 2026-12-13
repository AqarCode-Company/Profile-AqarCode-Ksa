"use client";

import { createContext } from "react";

import type { Dictionary } from "./dictionaries";
import type { Locale } from "./locales";

export interface I18nValue {
  readonly locale: Locale;
  readonly dir: "ltr" | "rtl";
  readonly t: Dictionary;
}

export const I18nContext = createContext<I18nValue | null>(null);
