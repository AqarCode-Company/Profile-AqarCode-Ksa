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

import { sectionIndex } from "@/app/config/sections";
import { Band } from "@/components/shared/Band";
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

/**
 * Home services band. It wears the studio's inverted surface: the mint primary
 * with dark type, edged top and bottom by the same drifting wave divider the
 * old home sections used, so it reads as a band lifted out of the dark page.
 */
export function Services() {
  const { locale, dir, t } = useI18n();
  const copy = t.studio.services;
  const Arrow = dir === "rtl" ? ArrowUpLeft : ArrowUpRight;
  return (
    <Band id="services">
      <div id="expertise" className="scroll-mt-24">
        <SectionHeader
          tone="dark"
          index={sectionIndex("services")}
          eyebrow={copy.eyebrow}
          title={copy.title}
          lede={copy.description}
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(([key, Icon], index) => (
            <li key={key}>
              <SpotlightCard className="lift group h-full rounded-3xl border border-primary-foreground/15 bg-primary-foreground/[0.07] p-6 transition-colors duration-500 hover:border-primary-foreground/30 hover:bg-primary-foreground/[0.12]">
                <div className="flex items-center justify-between gap-2">
                  <Icon className="size-5 text-accent" aria-hidden="true" />
                  <bdi className="font-display text-sm text-primary-foreground/60 tabular-nums">
                    {localizeDigits(`0${index + 1}`, locale)}
                  </bdi>
                </div>
                <h3 className="mt-5 text-xl leading-snug">{copy.items[key].title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-primary-foreground/70">
                  {copy.items[key].description}
                </p>
              </SpotlightCard>
            </li>
          ))}
        </ul>
        <Link
          href={`/${locale}/services`}
          className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-primary-foreground/30 px-5 text-sm transition-colors hover:border-primary-foreground hover:bg-primary-foreground hover:text-primary"
        >
          {copy.all}
          <Arrow className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </Band>
  );
}
