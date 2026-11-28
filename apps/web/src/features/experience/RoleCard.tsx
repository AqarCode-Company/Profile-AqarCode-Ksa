import { ChevronDown } from "lucide-react";

import { Reveal } from "@/components/shared/Reveal";
import { SpotlightCard } from "@/components/shared/SpotlightCard";
import { cn } from "@/lib/utils";

import type { ExperienceRole } from "./content";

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
  const panelId = `experience-panel-${index}`;

  return (
    <Reveal delay={index * 100} variant="reveal-blur">
      <SpotlightCard
        as="article"
        className="edge-card lift relative rounded-4xl bg-card p-6 sm:p-10"
      >
        <span
          aria-hidden="true"
          className="absolute -left-6 top-11 hidden h-px w-6 bg-[var(--edge-seam)] sm:-left-10 sm:block sm:w-10"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[1.7rem] top-[2.6rem] size-2.5 rounded-full bg-accent ring-4 ring-background sm:-left-[2.95rem]"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="group flex w-full flex-wrap items-start justify-between gap-x-8 gap-y-4 text-left"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <p className="eyebrow">{role.company}</p>
              <span className="hairline rounded-full px-2.5 py-0.5 text-[0.68rem] uppercase tracking-[0.16em] text-accent">
                {role.status}
              </span>
            </div>
            <h3 className="mt-3 text-2xl transition-colors group-hover:text-accent sm:text-[1.75rem]">
              {role.role}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">{role.focus}</p>
          </div>

          <div className="flex items-start gap-5">
            <p className="figure text-sm text-muted-foreground sm:text-right">
              {role.period}
              <span className="mt-1 block text-xs uppercase tracking-[0.18em]">{role.place}</span>
            </p>
            <span className="hairline grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors group-hover:text-accent">
              <ChevronDown
                className={cn("size-4 transition-transform duration-300", isOpen && "rotate-180")}
              />
            </span>
          </div>
        </button>

        {/* Always-visible summary: metrics + stack */}
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[var(--edge-line)] pt-6">
          {role.metrics.map((metric) => (
            <div key={metric.label}>
              <p className="figure text-2xl">{metric.value}</p>
              <p className="eyebrow mt-1">{metric.label}</p>
            </div>
          ))}
          <div className="ml-auto flex flex-wrap gap-2">
            {role.stack.map((technology) => (
              <span
                key={technology}
                className="hairline rounded-full px-3 py-1 text-xs text-muted-foreground"
              >
                {technology}
              </span>
            ))}
          </div>
        </div>

        {/* Expandable detail */}
        <div
          id={panelId}
          className={cn(
            "grid transition-all duration-500 ease-out",
            isOpen ? "mt-6 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            <div className="border-t border-[var(--edge-line)] pt-6">
              <p className="eyebrow">Highlights</p>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {role.points.map((point) => (
                  <li
                    key={point}
                    className="flex gap-3 text-sm leading-relaxed text-muted-foreground"
                  >
                    <span className="mt-2 h-px w-4 shrink-0 bg-accent" />
                    {point}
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
