import { JsonLd } from "@/components/shared/JsonLd";
import { getDictionary, type Locale } from "@/i18n";
import { serviceOfferingsJsonLd } from "@/lib/structured-data";

import { getServiceEntries } from "./catalog";
import { ServiceList } from "./ServicePicker";

export function ServicesPage({ locale }: { locale: Locale }) {
  const { services, pages } = getDictionary(locale).studio;
  const entries = getServiceEntries(locale);
  const structuredServices = serviceOfferingsJsonLd(
    locale,
    entries.map((service) => ({
      id: service.id,
      name: service.title,
      description: service.description,
    })),
  );

  return (
    <>
      <JsonLd data={structuredServices} />
      <p className="text-xs font-medium text-accent">{services.eyebrow}</p>
      <h1 className="mt-3 text-5xl sm:text-6xl">{pages.services.title}</h1>
      <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">{services.description}</p>
      <ServiceList locale={locale} services={entries} />
    </>
  );
}
