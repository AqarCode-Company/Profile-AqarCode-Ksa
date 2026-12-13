"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

import { CurrencySwitcher } from "./CurrencySwitcher";
import { PlanPrice } from "./PlanPrice";
import { deliveryDays, planIds } from "./prices";

/**
 * The home page only summarises the plans. Every card links to its own detail page,
 * where the full scope, price and delivery notes live.
 */
export function PricingSummary() {
  const { locale, dir, t } = useI18n();
  const { pricing: copy, pages } = t.studio;
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section id="pricing" className="scroll-mt-24 px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="03"
          eyebrow={copy.eyebrow}
          title={pages.pricing.title}
          lede={pages.pricing.description}
          aside={<CurrencySwitcher label={copy.currencyLabel} />}
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {planIds.map((id) => {
            const plan = copy.plans[id];
            const days = deliveryDays[id];
            return (
              <Link
                key={id}
                href={`/${locale}/pricing/${id}`}
                aria-label={`${copy.details}: ${plan.title}`}
                className="lift group flex min-w-0 flex-col rounded-3xl bg-card p-6 edge-card transition-colors hover:border-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <h3 className="text-xl leading-snug">{plan.title}</h3>
                <p className="mt-2 min-h-[3.25rem] text-sm leading-relaxed text-muted-foreground">
                  {plan.body}
                </p>
                <p className="mt-5 border-y border-border py-4 font-medium">
                  <PlanPrice plan={id} locale={locale} fromLabel={copy.from} />
                </p>
                {days ? (
                  <p className="mt-4 text-sm text-muted-foreground">
                    {copy.delivery}: <bdi>{localizeDigits(days.join("–"), locale)}</bdi> {copy.days}
                  </p>
                ) : null}
                <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-medium text-accent">
                  {copy.details}
                  <Arrow
                    className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </div>

        <p className="mt-7 max-w-2xl text-xs leading-relaxed text-muted-foreground">{copy.note}</p>
        <p className="mt-3 max-w-2xl text-xs leading-relaxed text-muted-foreground">
          {copy.currencyNote}
        </p>
      </div>
    </section>
  );
}
