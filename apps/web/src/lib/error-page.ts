import { getDictionary, negotiateLocale, type Locale } from "@/i18n";

/**
 * Last-resort HTML for failures that happen before React can render a route.
 * It is deliberately self-contained and localized from the request header.
 */
export function renderErrorPage(locale: Locale = "en"): string {
  const copy = getDictionary(locale).errors;
  const dir = locale === "ar" ? "rtl" : "ltr";

  return `<!doctype html>
<html lang="${locale}" dir="${dir}">
  <head>
    <meta charset="utf-8" />
    <title>${copy.errorTitle}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: #fafafa; color: #111; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      [dir="rtl"] body { font-family: "Readex Pro Variable", system-ui, sans-serif; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: #4b5563; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.5rem 1rem; border-radius: 0.375rem; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #111; color: #fff; }
      .secondary { background: #fff; color: #111; border-color: #d1d5db; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>${copy.errorTitle}</h1>
      <p>${copy.errorBody}</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">${copy.retry}</button>
        <a class="secondary" href="/${locale}">${copy.goHome}</a>
      </div>
    </div>
  </body>
</html>`;
}

/** Convenience for server entrypoints that already hold the incoming Request. */
export function renderErrorPageForRequest(request: Request): string {
  return renderErrorPage(negotiateLocale(request.headers.get("accept-language")));
}
