import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

import { localizeDigits } from "@/i18n/format";
import { getDictionary, type Locale } from "@/i18n";

import { deliveryDays, planIds, startingPricesSar } from "./prices";

export function Pricing({ locale, embedded = false }: { locale: Locale; embedded?: boolean }) {
  const Heading = embedded ? "h2" : "h1";
  const Tier = embedded ? "h3" : "h2";
  const { pricing: copy, pages } = getDictionary(locale).studio;
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const currency = new Intl.NumberFormat(`${locale}-SA`, {
    style: "currency",
    currency: "SAR",
    maximumFractionDigits: 0,
  });
  return (
    <>
      <p className="text-xs font-medium tracking-[0.18em] text-accent uppercase rtl:tracking-normal">
        {copy.eyebrow}
      </p>
      <Heading className="mt-3 text-balance text-[2.65rem] leading-[1.05] sm:text-6xl">
        {pages.pricing.title}
      </Heading>
      <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">{copy.description}</p>
      <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {planIds.map((id) => {
          const plan = copy.plans[id];
          const amount = startingPricesSar[id];
          const days = deliveryDays[id];
          return (
            <article
              key={id}
              className="lift flex min-w-0 flex-col rounded-3xl bg-card p-6 edge-card"
            >
              <Tier className="text-xl leading-snug">{plan.title}</Tier>
              <p className="mt-2 min-h-[3.25rem] text-sm leading-relaxed text-muted-foreground">
                {plan.body}
              </p>
              <p className="mt-5 border-y border-border py-4 font-medium">
                {amount ? (
                  <>
                    {id === "custom" ? (
                      <span className="block text-xs text-muted-foreground">{copy.from}</span>
                    ) : null}
                    <bdi className="font-display text-2xl tabular-nums">
                      {currency.format(amount)}
                    </bdi>
                  </>
                ) : (
                  copy.quote
                )}
              </p>
              {days ? (
                <p className="mt-4 text-sm text-muted-foreground">
                  {copy.delivery}: <bdi>{localizeDigits(days.join("–"), locale)}</bdi> {copy.days}
                </p>
              ) : null}
              <ul className="space-y-3 py-5 text-sm leading-relaxed text-muted-foreground">
                {plan.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                aria-label={`${copy.cta}: ${plan.title}`}
                href={`/${locale}/contact`}
                className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
              >
                {copy.cta}
                <Arrow className="size-4 shrink-0" aria-hidden="true" />
              </Link>
            </article>
          );
        })}
      </div>
      {Object.keys(deliveryDays).length ? (
        <p className="mt-7 max-w-2xl text-xs leading-relaxed text-muted-foreground">
          {copy.timelineNote}
        </p>
      ) : null}
      <p className="mt-7 max-w-2xl text-xs leading-relaxed text-muted-foreground">{copy.note}</p>
    </>
  );
}
