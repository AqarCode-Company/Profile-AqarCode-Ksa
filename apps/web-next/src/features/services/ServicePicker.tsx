"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

import { localizeDigits } from "@/i18n/format";
import type { Locale } from "@/i18n";

import { getServiceCatalog } from "./catalog";

export function ServicePicker({ locale }: { locale: Locale }) {
  const [index, setIndex] = useState(0);
  const copy = getServiceCatalog(locale);
  const dir = locale === "ar" ? "rtl" : "ltr";
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const [title, body, includes] = copy.rows[index] ?? copy.rows[0];
  const [forWhom, steps] = copy.answers[index] ?? copy.answers[0] ?? ["", []];
  return (
    <div
      dir="ltr"
      className="mt-8 grid min-w-0 gap-5 md:mt-10 md:grid-cols-[minmax(14rem,1fr)_minmax(0,2.4fr)] lg:gap-8"
    >
      <div dir={dir} className="min-w-0 rounded-3xl bg-card p-4 edge-card sm:p-5">
        <label
          htmlFor="service-select"
          className="mb-2 block text-sm text-muted-foreground md:hidden"
        >
          {copy.picker}
        </label>
        <select
          id="service-select"
          value={index}
          onChange={(e) => setIndex(Number(e.currentTarget.value))}
          className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-accent md:hidden"
        >
          {copy.rows.map(([name], i) => (
            <option value={i} key={name}>
              {name}
            </option>
          ))}
        </select>
        <div className="hidden md:block" role="group" aria-label={copy.picker}>
          <p className="mb-2 px-3 text-xs font-medium text-muted-foreground">{copy.picker}</p>
          {copy.rows.map(([name], i) => (
            <button
              type="button"
              key={name}
              aria-controls="service-details"
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
              className="my-1 flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-3 text-start text-sm outline-accent hover:bg-muted aria-pressed:border-accent/40 aria-pressed:bg-muted"
            >
              <bdi className="font-display text-xs text-muted-foreground">
                {localizeDigits(`0${i + 1}`, locale)}
              </bdi>
              <span>{name}</span>
            </button>
          ))}
        </div>
      </div>
      <section
        id="service-details"
        dir={dir}
        className="min-w-0 rounded-3xl bg-card p-6 edge-card sm:p-9"
        aria-labelledby="service-details-title"
      >
        <div aria-live="polite" aria-atomic="true">
          <h2
            id="service-details-title"
            className="text-balance text-3xl leading-tight sm:text-4xl"
          >
            {title}
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">{body}</p>
          <dl className="mt-6 space-y-5 border-t border-border pt-5 text-sm">
            <div>
              <dt className="font-medium">{copy.forWhom}</dt>
              <dd className="mt-1.5 max-w-xl leading-relaxed text-muted-foreground">{forWhom}</dd>
            </div>
            <div>
              <dt className="font-medium">{copy.process}</dt>
              <dd className="mt-1.5">
                <ol className="max-w-xl space-y-2 leading-relaxed text-muted-foreground">
                  {steps.map((step, stepIndex) => (
                    <li key={step} className="flex gap-3">
                      <bdi className="mt-0.5 shrink-0 font-display text-xs text-accent tabular-nums">
                        {localizeDigits(`0${stepIndex + 1}`, locale)}
                      </bdi>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </dd>
            </div>
          </dl>
          <h3 className="mt-6 border-t border-border pt-5 text-sm font-medium">{copy.includes}</h3>
          <ul className="mb-7 mt-3 space-y-3 text-sm text-muted-foreground">
            {includes.map((value) => (
              <li key={value} className="flex items-start gap-2">
                <Check className="size-4 shrink-0 text-accent" aria-hidden="true" />
                {value}
              </li>
            ))}
          </ul>
        </div>
        <Link
          href={`/${locale}/contact`}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm hover:border-accent hover:text-accent"
        >
          {copy.cta}
          <Arrow className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
