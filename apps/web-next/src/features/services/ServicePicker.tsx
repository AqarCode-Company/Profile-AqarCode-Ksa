import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";

import { localizeDigits } from "@/i18n/format";
import type { Locale } from "@/i18n";

import { getServiceCatalog, getServiceEntries } from "./catalog";

export function ServiceList({ locale }: { locale: Locale }) {
  const copy = getServiceCatalog(locale);
  const services = getServiceEntries(locale);

  return (
    <div dir={locale === "ar" ? "rtl" : "ltr"} className="mt-8 space-y-4 md:mt-10">
      {services.map((service, index) => (
        <details
          key={service.id}
          id={service.id}
          open={index === 0}
          className="group min-w-0 rounded-3xl bg-card edge-card"
        >
          <summary className="flex min-h-20 cursor-pointer list-none items-start gap-4 rounded-3xl p-5 outline-accent marker:hidden [&::-webkit-details-marker]:hidden sm:gap-5 sm:p-7">
            <bdi className="mt-1 shrink-0 font-display text-sm text-accent tabular-nums">
              {localizeDigits(String(index + 1).padStart(2, "0"), locale)}
            </bdi>
            <span className="min-w-0 flex-1">
              <span className="block text-xl leading-tight sm:text-2xl">{service.title}</span>
              <span className="mt-2 block max-w-3xl text-sm leading-relaxed text-muted-foreground">
                {service.description}
              </span>
            </span>
            <ChevronDown
              className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>

          <div className="border-t border-border px-5 pb-6 pt-5 sm:px-7 sm:pb-7">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-medium">{copy.forWhom}</h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {service.audience}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium">{copy.process}</h3>
                <ol className="mt-2 space-y-2 text-sm leading-relaxed text-muted-foreground">
                  {service.process.map((step, stepIndex) => (
                    <li key={stepIndex} className="flex gap-3">
                      <bdi className="mt-0.5 shrink-0 font-display text-xs text-accent tabular-nums">
                        {localizeDigits(String(stepIndex + 1).padStart(2, "0"), locale)}
                      </bdi>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <h3 className="mt-6 border-t border-border pt-5 text-sm font-medium">
              {copy.includes}
            </h3>
            <ul className="mt-3 space-y-3 text-sm text-muted-foreground">
              {service.deliverables.map((value) => (
                <li key={value} className="flex items-start gap-2">
                  <Check className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{value}</span>
                </li>
              ))}
            </ul>

            <Link
              href={"/" + locale + "/contact"}
              className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm hover:border-accent hover:text-accent"
            >
              {copy.cta}
            </Link>
          </div>
        </details>
      ))}
    </div>
  );
}
