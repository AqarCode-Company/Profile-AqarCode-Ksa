"use client";

import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { SpotlightCard } from "@/components/shared/SpotlightCard";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

import { ProjectPreview } from "./ProjectPreview";
import { coverSrcSet } from "./covers";
import { localizedProjectPath, projectPath } from "./paths";
import type { Project } from "./types";

export function ProjectCard({
  project,
  titleLevel = "h3",
}: {
  project: Project;
  titleLevel?: "h2" | "h3";
}) {
  const { dir, locale, t } = useI18n();
  const copy = t.projects;
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  const External = dir === "rtl" ? ArrowUpLeft : ArrowUpRight;
  const Title = titleLevel;
  const href = localizedProjectPath(locale, projectPath(project.slug));
  const srcSet = coverSrcSet(project.coverImage);
  // Only http(s) links are treated as a live site; anything else renders nothing.
  const liveUrl =
    project.demoUrl && /^https?:\/\//i.test(project.demoUrl) ? project.demoUrl : null;

  return (
    <SpotlightCard
      as="article"
      className="project-preview-card lift group flex h-full flex-col overflow-hidden rounded-4xl bg-card edge-card"
    >
      <div className="relative aspect-[1400/826] overflow-hidden bg-card">
        <img
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
          src={project.coverImage}
          srcSet={srcSet}
          sizes={srcSet ? "(max-width: 768px) 100vw, 540px" : undefined}
          alt={`${project.title} ${copy.imageAltSuffix}`}
          loading="lazy"
          decoding="async"
          width={1400}
          height={826}
        />
        {project.secondaryImage ? (
          <img
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
            src={project.secondaryImage}
            alt=""
            loading="lazy"
            decoding="async"
            width={1400}
            height={826}
          />
        ) : null}
        <ProjectPreview slug={project.slug} />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-scrim/70 via-scrim/5 to-transparent opacity-80"
        />
        <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3">
          <span className="rounded-full bg-card/85 px-4 py-1.5 text-[0.68rem] tracking-[0.16em] uppercase rtl:tracking-normal backdrop-blur-md edge-panel">
            {copy.categories[project.category]}
          </span>
          <bdi className="font-display tabular-nums tracking-[-0.03em] text-sm text-onmedia/85">
            {localizeDigits(project.ref, locale)}
          </bdi>
        </div>
      </div>

      <div className="project-preview-details flex flex-1 flex-col p-7 sm:p-8">
        <Title className="text-2xl leading-tight">{project.title}</Title>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{project.summary}</p>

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

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-8">
          <Link
            href={href}
            aria-label={`${copy.viewDetails}: ${project.title}`}
            className="focus-visible:ring-accent inline-flex min-h-9 w-fit items-center gap-2 rounded-full border border-foreground/20 px-4 py-2 text-xs font-medium tracking-[0.12em] uppercase transition-colors outline-none hover:border-accent hover:text-accent focus-visible:ring-2 rtl:tracking-normal"
          >
            {copy.viewDetails}
            <Arrow className="size-4" aria-hidden="true" />
          </Link>
          {liveUrl ? (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${copy.liveSite}: ${project.title}`}
              className="focus-visible:ring-accent inline-flex min-h-9 w-fit items-center gap-2 rounded-full border border-transparent px-4 py-2 text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase transition-colors outline-none hover:border-accent hover:text-accent focus-visible:ring-2 rtl:tracking-normal"
            >
              {copy.liveSite}
              <External className="size-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </SpotlightCard>
  );
}
