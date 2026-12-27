"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";

import { sectionIndex } from "@/app/config/sections";
import { Band } from "@/components/shared/Band";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import type { PlanContent } from "@/lib/plans-content";

import { PricingAddons } from "./PricingAddons";
import { CurrencySwitcher } from "./CurrencySwitcher";
import { PlanPrice } from "./PlanPrice";
import { planIds, type PlanId } from "./prices";

/**
 * The home page only summarises the plans, and the price sits on the back of each card:
 * the face answers "what do I get and how long does it take", the back answers "what does
 * it cost and what am I committing to". The card flips on hover with a pointer, on tap with
 * a finger, and while it holds keyboard focus, so the price is never unreachable.
 */
export function PricingSummary({ planContent }: { planContent: PlanContent | null }) {
  const { locale, dir, t } = useI18n();
  const { pricing: copy, pages } = t.studio;
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  const [openPlan, setOpenPlan] = useState<PlanId | null>(null);

  const toggle = (id: PlanId) => setOpenPlan((current) => (current === id ? null : id));

  return (
    <Band id="pricing">
      <div>
        <SectionHeader
          tone="dark"
          index={sectionIndex("pricing")}
          eyebrow={copy.eyebrow}
          title={pages.pricing.title}
          lede={pages.pricing.description}
          aside={<CurrencySwitcher label={copy.currencyLabel} tone="dark" />}
        />

        {planContent === null ? (
          <p role="status" className="mt-6 text-sm text-primary-foreground/80">
            {copy.unavailable}
          </p>
        ) : (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {planIds.map((id) => {
              const plan = copy.plans[id];
              const flipped = openPlan === id;
              const record = planContent.copy[id];
              const title = record.title;
              const body = plan.body;
              return (
                <li key={id} className="flip-card">
                  <div
                    className="flip-inner relative h-full rounded-3xl border border-primary-foreground/15 bg-primary-foreground/[0.07]"
                    data-flipped={flipped}
                  >
                    {/* Face: what the plan is, and how long it takes. */}
                    <div
                      role="button"
                      tabIndex={0}
                      aria-expanded={flipped}
                      aria-label={`${copy.showPrice}: ${title}`}
                      onClick={(event) => {
                        if ((event.target as HTMLElement).closest("a,button")) return;
                        toggle(id);
                      }}
                      onKeyDown={(event) => {
                        if (event.key !== "Enter" && event.key !== " ") return;
                        if ((event.target as HTMLElement).closest("a,button")) return;
                        event.preventDefault();
                        toggle(id);
                      }}
                      className="flip-face flex h-full cursor-pointer flex-col rounded-3xl p-6 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <h3 className="text-xl leading-snug">{title}</h3>
                      <p className="mt-2 min-h-[3.25rem] text-sm leading-relaxed text-primary-foreground/70">
                        {body}
                      </p>
                      <p className="mt-4 text-sm text-primary-foreground/70">
                        {copy.delivery}:{" "}
                        <bdi className="font-medium text-primary-foreground">
                          {localizeDigits(String(record.deliveryDays), locale)}
                        </bdi>{" "}
                        {copy.days}
                      </p>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-6">
                        <button
                          type="button"
                          onClick={() => toggle(id)}
                          className="text-sm font-medium text-primary-foreground underline underline-offset-4"
                        >
                          {copy.showPrice}
                        </button>
                        <Link
                          href={`/${locale}/pricing/${id}`}
                          prefetch={false}
                          aria-label={`${copy.details}: ${title}`}
                          className="inline-flex items-center gap-2 text-sm font-medium text-primary-foreground/70 transition-colors hover:text-primary-foreground"
                        >
                          {copy.details}
                          <Arrow className="size-4 shrink-0" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>

                    {/* Back: the price, and what the fee does and does not cover. */}
                    <div className="flip-face flip-back absolute inset-0 flex flex-col rounded-3xl border border-primary-foreground/15 bg-primary-foreground/[0.07] p-6">
                      <h3 className="text-sm text-primary-foreground/70">{title}</h3>
                      <p className="mt-2 font-display text-2xl leading-tight">
                        <PlanPrice
                          plan={id}
                          locale={locale}
                          quotedLabel={copy.quotedPerMarket}
                          prices={planContent.prices}
                        />
                      </p>
                      <p className="mt-3 text-xs leading-relaxed text-primary-foreground/70">
                        {copy.cardNote}
                      </p>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                        <button
                          type="button"
                          onClick={() => setOpenPlan(null)}
                          className="text-sm font-medium text-primary-foreground underline underline-offset-4"
                        >
                          {copy.hidePrice}
                        </button>
                        <Link
                          href={`/${locale}/pricing/${id}`}
                          prefetch={false}
                          className="inline-flex items-center gap-2 text-sm font-medium text-primary-foreground/70 transition-colors hover:text-primary-foreground"
                        >
                          {copy.details}
                          <Arrow className="size-4 shrink-0" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {planContent?.addons.length ? <PricingAddons addons={planContent.addons} /> : null}
      </div>
    </Band>
  );
}
