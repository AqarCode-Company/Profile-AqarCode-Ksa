"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import type { PlanContent } from "@/lib/plans-content";

import { CurrencySwitcher } from "./CurrencySwitcher";
import { PlanPrice } from "./PlanPrice";
import { deliveryDays, type PlanId } from "./prices";

export function PlanDetails({
  plan,
  planContent,
}: {
  plan: PlanId;
  planContent?: PlanContent | undefined;
}) {
  const { locale, dir, t } = useI18n();
  const { pricing: copy } = t.studio;
  const detail = copy.plans[plan];
  const days = deliveryDays[plan];
  // A published record takes the plan's place; anything not published keeps the copy here.
  const record = planContent?.copy[plan];
  const title = record?.title ?? detail.title;
  const body = record?.body ?? detail.body;
  const includes = record?.includes.length ? record.includes : detail.includes;
  const Back = dir === "rtl" ? ArrowRight : ArrowLeft;
  const Forward = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <article>
      <Link
        href={`/${locale}#pricing`}
        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 text-sm transition-colors hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <Back className="size-4 shrink-0" aria-hidden="true" />
        {copy.backToPricing}
      </Link>

      <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.72fr)] lg:items-start lg:gap-12">
        <header>
          <p className="text-xs font-medium tracking-[0.18em] text-accent uppercase rtl:tracking-normal">
            {copy.eyebrow}
          </p>
          <h1 className="mt-3 text-balance text-[2.65rem] leading-[1.05] sm:text-6xl">{title}</h1>
          <p className="mt-4 max-w-prose leading-relaxed text-muted-foreground">{body}</p>

          <h2 className="mt-10 text-2xl">{copy.includes}</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {includes.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-2xl bg-card p-4 text-sm leading-relaxed edge-card"
              >
                <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </header>

        <aside className="rounded-3xl bg-card p-6 edge-card sm:p-8 lg:sticky lg:top-28">
          <p className="text-[0.72rem] tracking-[0.22em] uppercase text-muted-foreground rtl:tracking-normal rtl:normal-case">
            {copy.eyebrow}
          </p>
          <p className="mt-3 font-medium">
            <PlanPrice
              plan={plan}
              locale={locale}
              quotedLabel={copy.quotedPerMarket}
              prices={planContent?.prices}
            />
          </p>
          <CurrencySwitcher label={copy.currencyLabel} className="mt-5" />
          {record?.delivery ? (
            <p className="mt-5 text-sm text-muted-foreground">
              {copy.delivery}: <bdi>{record.delivery}</bdi>
            </p>
          ) : days ? (
            <p className="mt-5 text-sm text-muted-foreground">
              {copy.delivery}: <bdi>{localizeDigits(days.join("–"), locale)}</bdi> {copy.days}
            </p>
          ) : null}
          <Link
            href={`/${locale}/contact`}
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {copy.cta}
            <Forward className="size-4 shrink-0" aria-hidden="true" />
          </Link>
          <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
            {copy.note}
          </p>
        </aside>
      </div>

      <div className="mt-10 max-w-3xl space-y-3 border-t border-[var(--edge-line)] pt-6 text-xs leading-relaxed text-muted-foreground">
        {Object.keys(deliveryDays).length ? <p>{copy.timelineNote}</p> : null}
        <p>{copy.currencyNote}</p>
      </div>
    </article>
  );
}
