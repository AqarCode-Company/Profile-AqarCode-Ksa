"use client";

import { ChevronDown } from "lucide-react";

import { Reveal } from "@/components/shared/Reveal";
import { SpotlightCard } from "@/components/shared/SpotlightCard";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import type { Dictionary } from "@/i18n";
import { cn } from "@/utils/cn";

type ExperienceRole = Dictionary["experience"]["roles"][number];

export function RoleCard({
  role,
  index,
  isOpen,
  onToggle,
}: {
  role: ExperienceRole;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const { locale, t } = useI18n();
  const panelId = `experience-panel-${index}`;

  return (
    <Reveal delay={index * 100} variant="reveal-blur">
      <SpotlightCard
        as="article"
        className="edge-card lift relative rounded-4xl bg-card p-6 sm:p-10"
      >
        <span
          aria-hidden="true"
          className="absolute -start-6 top-11 hidden h-px w-6 bg-[var(--edge-seam)] sm:-start-10 sm:block sm:w-10"
        />
        <span
          aria-hidden="true"
          className="absolute -start-[1.7rem] top-[2.6rem] size-2.5 rounded-full bg-accent ring-4 ring-background sm:-start-[2.95rem]"
        />

        <h3 className="sr-only">{role.role}</h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="group flex w-full flex-wrap items-start justify-between gap-x-8 gap-y-4 text-start"
        >
          <span className="block min-w-0">
            <span className="flex flex-wrap items-center gap-3">
              <span className="text-[0.72rem] tracking-[0.22em] uppercase text-muted-foreground rtl:tracking-normal rtl:normal-case">
                {role.company}
              </span>
              <span className="border border-[var(--edge-line)] rounded-full px-2.5 py-0.5 text-[0.68rem] uppercase tracking-[0.16em] text-accent">
                {role.status}
              </span>
            </span>
            <span className="mt-3 block text-2xl transition-colors group-hover:text-accent sm:text-[1.75rem]">
              {role.role}
            </span>
            <span className="mt-2 block text-sm text-muted-foreground">{role.focus}</span>
          </span>

          <span className="flex items-start gap-5">
            <span className="font-display tabular-nums tracking-[-0.03em] block text-sm text-muted-foreground sm:text-end">
              {localizeDigits(role.period, locale)}
              <span className="mt-1 block text-xs uppercase tracking-[0.18em]">{role.place}</span>
            </span>
            <span className="border border-[var(--edge-line)] grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors group-hover:text-accent">
              <ChevronDown
                className={cn("size-4 transition-transform duration-300", isOpen && "rotate-180")}
                aria-hidden="true"
              />
            </span>
          </span>
        </button>

        {/* Always-visible summary: metrics + stack */}
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[var(--edge-line)] pt-6">
          {role.metrics.map((metric) => (
            <div key={metric.label}>
              <p className="font-display tabular-nums tracking-[-0.03em] text-2xl">
                {localizeDigits(metric.value, locale)}
              </p>
              <p className="text-[0.72rem] tracking-[0.22em] uppercase text-muted-foreground rtl:tracking-normal rtl:normal-case mt-1">
                {metric.label}
              </p>
            </div>
          ))}
          <div className="ms-auto flex flex-wrap gap-2">
            {role.stack.map((technology) => (
              <span
                key={technology}
                className="border border-[var(--edge-line)] rounded-full px-3 py-1 text-xs text-muted-foreground"
              >
                {technology}
              </span>
            ))}
          </div>
        </div>

        {/* Expandable detail */}
        <div
          id={panelId}
          inert={!isOpen}
          className={cn(
            "grid transition-all duration-500 ease-out",
            isOpen ? "mt-6 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            <div className="border-t border-[var(--edge-line)] pt-6">
              <p className="text-[0.72rem] tracking-[0.22em] uppercase text-muted-foreground rtl:tracking-normal rtl:normal-case">
                {t.experience.highlights}
              </p>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {role.points.map((point) => (
                  <li
                    key={point}
                    className="flex gap-3 text-sm leading-relaxed text-muted-foreground"
                  >
                    <span className="mt-2 h-px w-4 shrink-0 bg-accent" />
                    {localizeDigits(point, locale)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </SpotlightCard>
    </Reveal>
  );
}
