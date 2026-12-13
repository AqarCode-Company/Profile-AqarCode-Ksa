"use client";

import { ArrowUpRight } from "lucide-react";

import { Reveal } from "@/components/shared/Reveal";
import { SpotlightCard } from "@/components/shared/SpotlightCard";
import { Tooltip } from "@/components/shared/Tooltip";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

import type { Project } from "./types";

export function ProjectCard({
  project,
  index,
  reveal = true,
}: {
  project: Project;
  index: number;
  reveal?: boolean;
}) {
  const { locale, t } = useI18n();
  const copy = t.projects;
  const item = copy.items[project.id];

  const card = (
    <SpotlightCard
      as="article"
      className="lift group flex h-full flex-col overflow-hidden rounded-4xl bg-card edge-card"
    >
      <div className="relative aspect-[1400/826] overflow-hidden bg-card">
        <img
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
          src={project.image}
          srcSet={
            [
              "/images/duset-hotels.webp",
              "/images/stayro.webp",
              "/images/dahab-hostel.webp",
              "/images/vingo-roll.webp",
            ].includes(project.image)
              ? `${project.image.replace(".webp", "-700.webp")} 700w, ${project.image} 1400w`
              : undefined
          }
          sizes={
            [
              "/images/duset-hotels.webp",
              "/images/stayro.webp",
              "/images/dahab-hostel.webp",
              "/images/vingo-roll.webp",
            ].includes(project.image)
              ? "(max-width: 768px) 100vw, 380px"
              : undefined
          }
          alt={`${item.title} ${copy.imageAltSuffix}`}
          loading="lazy"
          decoding="async"
          width={1400}
          height={826}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-scrim/70 via-scrim/5 to-transparent opacity-80"
        />
        <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3">
          <span className="rounded-full bg-card/85 px-4 py-1.5 text-[0.68rem] tracking-[0.16em] uppercase backdrop-blur-md edge-panel">
            {copy.categories[project.category]}
          </span>
          <span className="font-display tabular-nums tracking-[-0.03em] text-sm text-onmedia/85">
            {localizeDigits(project.ref, locale)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-7 sm:p-8">
        <h3 className="text-2xl leading-tight">{item.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.summary}</p>

        {project.stack.length > 0 ? (
          <ul className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((technology) => (
              <li
                key={technology}
                className="rounded-full px-3.5 py-1.5 text-xs text-muted-foreground border border-[var(--edge-line)]"
              >
                {technology}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto pt-8">
          <Tooltip label={copy.viewDemo} side="top">
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={copy.viewDemo}
              className="focus-visible:ring-accent inline-flex w-fit items-center gap-2 rounded-full border border-foreground/20 px-4 py-2 text-xs font-medium tracking-[0.12em] uppercase transition-colors outline-none hover:border-accent hover:text-accent focus-visible:ring-2"
            >
              {copy.viewDemo}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </Tooltip>
        </div>
      </div>
    </SpotlightCard>
  );
  return reveal ? (
    <Reveal delay={index * 90} variant="reveal-blur">
      {card}
    </Reveal>
  ) : (
    card
  );
}
