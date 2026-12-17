import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";

import { localizeDigits } from "@/i18n/format";
import type { Locale } from "@/i18n";

import { getServiceCatalog, type ServiceEntry } from "./catalog";

export function ServiceList({
  locale,
  services,
}: {
  locale: Locale;
  services: readonly ServiceEntry[];
}) {
  const copy = getServiceCatalog(locale);

  return (
    <div dir={locale === "ar" ? "rtl" : "ltr"} className="mt-8 space-y-5 md:mt-10">
      {services.map((service, index) => (
        <article
          key={service.id}
          id={service.id}
          className="min-w-0 rounded-3xl bg-card p-5 edge-card sm:p-7"
        >
          <div className="flex items-start gap-4 sm:gap-5">
            <bdi className="mt-1 shrink-0 font-display text-sm text-accent tabular-nums">
              {localizeDigits(String(index + 1).padStart(2, "0"), locale)}
            </bdi>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h2 className="text-balance text-2xl leading-tight sm:text-3xl">{service.title}</h2>
                {service.badge ? (
                  <span className="rounded-full border border-accent/40 px-3 py-1 text-xs font-medium text-accent">
                    {service.badge}
                  </span>
                ) : null}
              </div>
              <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">
                {service.description}
              </p>
            </div>
          </div>

          <details open={index === 0} className="group mt-5 border-t border-border pt-4">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl outline-accent marker:hidden [&::-webkit-details-marker]:hidden">
              <span className="text-sm font-medium">{copy.details}</span>
              <ChevronDown
                className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>

            <div className="pt-5">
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
        </article>
      ))}
    </div>
  );
}
