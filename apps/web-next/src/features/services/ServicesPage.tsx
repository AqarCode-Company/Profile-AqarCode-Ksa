import { getDictionary, type Locale } from "@/i18n";

import { ServicePicker } from "./ServicePicker";

export function ServicesPage({ locale }: { locale: Locale }) {
  const { services, pages } = getDictionary(locale).studio;
  return (
    <>
      <p className="text-xs font-medium text-accent">{services.eyebrow}</p>
      <h1 className="mt-3 text-5xl sm:text-6xl">{pages.services.title}</h1>
      <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">{services.description}</p>
      <ServicePicker locale={locale} />
    </>
  );
}
