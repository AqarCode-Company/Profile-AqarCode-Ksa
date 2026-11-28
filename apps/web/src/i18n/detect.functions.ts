import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

import { negotiateLocale } from "./locales";

/** Server-only Accept-Language negotiation; no client bundle or redirect flash. */
export const detectInitialLocale = createServerFn({ method: "GET" }).handler(async () =>
  negotiateLocale(getRequestHeader("accept-language")),
);
