import { createFileRoute, notFound } from "@tanstack/react-router";

import { createPageLinks, createPageMeta } from "@/app/config/seo";
import { HomePage } from "@/app/layouts/HomePage";
import { DEFAULT_LOCALE, isLocale } from "@/i18n";

export const Route = createFileRoute("/$locale")({
  beforeLoad: ({ params }) => {
    if (!isLocale(params.locale)) throw notFound();
  },
  head: ({ params }) => {
    const locale = isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
    return { meta: createPageMeta(locale), links: createPageLinks(locale) };
  },
  component: HomePage,
});
