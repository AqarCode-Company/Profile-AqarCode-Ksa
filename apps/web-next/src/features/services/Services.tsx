"use client";

import Link from "next/link";
import {
  ArrowUpLeft,
  ArrowUpRight,
  Building2,
  ChartNoAxesCombined,
  Globe,
  Workflow,
} from "lucide-react";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { SpotlightCard } from "@/components/shared/SpotlightCard";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

const services = [
  ["websites", Globe],
  ["listings", Building2],
  ["operations", Workflow],
  ["dashboards", ChartNoAxesCombined],
] as const;

export function Services() {
  const { locale, dir, t } = useI18n();
  const copy = t.studio.services;
  const Arrow = dir === "rtl" ? ArrowUpLeft : ArrowUpRight;
  return (
    <section
      id="services"
      className="scroll-mt-24 border-y border-border bg-muted/40 px-4 py-16 sm:py-24"
    >
      <div id="expertise" className="mx-auto max-w-6xl scroll-mt-24">
        <SectionHeader
          index="02"
          eyebrow={copy.eyebrow}
          title={copy.title}
          lede={copy.description}
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(([key, Icon], index) => (
            <li key={key}>
              <SpotlightCard className="lift group h-full rounded-3xl bg-card p-6 edge-card">
                <div className="flex items-center justify-between gap-2">
                  <Icon className="size-5 text-accent" aria-hidden="true" />
                  <bdi className="font-display text-sm text-muted-foreground tabular-nums">
                    {localizeDigits(`0${index + 1}`, locale)}
                  </bdi>
                </div>
                <h3 className="mt-5 text-xl leading-snug">{copy.items[key].title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {copy.items[key].description}
                </p>
              </SpotlightCard>
            </li>
          ))}
        </ul>
        <Link
          href={`/${locale}/services`}
          className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-5 text-sm transition-colors hover:border-accent hover:text-accent"
        >
          {copy.all}
          <Arrow className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
