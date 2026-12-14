"use client";

import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { PointerEvent } from "react";

import { StickyDeck } from "@/components/shared/StickyDeck";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import { prefersReducedMotion, supportsFinePointer } from "@/lib/motion";

import { ProjectPreview } from "./ProjectPreview";
import { coverSrcSet } from "./covers";
import { localizedProjectPath, projectPath } from "./paths";
import type { Project } from "./types";

/**
 * The home projects deck. The scroll mechanism lives in StickyDeck, so this section and the
 * About storyboard pin, step and enter by exactly the same code.
 */
export function ShowcaseDeck({ projects }: { projects: readonly Project[] }) {
  return (
    <StickyDeck
      items={projects}
      itemKey={(project) => project.slug}
      className="max-w-5xl"
      renderPanel={(project, index, count) => (
        <ShowcasePanel project={project} index={index} count={count} />
      )}
    />
  );
}

function pullCTA(event: PointerEvent<HTMLSpanElement>) {
  if (event.pointerType !== "mouse" || prefersReducedMotion() || !supportsFinePointer()) return;
  const frame = event.currentTarget;
  const bounds = frame.getBoundingClientRect();
  const pull = (value: number) => Math.max(-28, Math.min(28, value * 0.35));
  frame.style.setProperty("--cta-x", `${pull(event.clientX - bounds.left - bounds.width / 2)}px`);
  frame.style.setProperty("--cta-y", `${pull(event.clientY - bounds.top - bounds.height / 2)}px`);
}

function resetCTA(event: PointerEvent<HTMLSpanElement>) {
  event.currentTarget.style.removeProperty("--cta-x");
  event.currentTarget.style.removeProperty("--cta-y");
}

function ShowcasePanel({
  project,
  index,
  count,
}: {
  project: Project;
  index: number;
  count: number;
}) {
  const { dir, locale, t } = useI18n();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  const External = dir === "rtl" ? ArrowUpLeft : ArrowUpRight;
  const copy = t.projects;
  const responsive = coverSrcSet(project.coverImage);
  const liveUrl = project.demoUrl && /^https?:\/\//i.test(project.demoUrl) ? project.demoUrl : null;
  const number = (value: number) => localizeDigits(String(value).padStart(2, "0"), locale);

  return (
    <article className="deck-panel showcase-panel project-preview-card relative isolate flex min-h-[24rem] flex-col items-start justify-end overflow-hidden rounded-3xl bg-card px-3 pt-28 pb-3 shadow-[var(--shadow-soft)] edge-card [direction:ltr] sm:px-5 sm:pt-52 sm:pb-5 md:min-h-[30rem] md:p-8 lg:p-10">
      <img
        className="absolute inset-0 -z-20 h-full w-full object-cover object-top"
        src={project.coverImage}
        srcSet={responsive}
        sizes={responsive ? "(min-width: 1056px) 1024px, calc(100vw - 32px)" : undefined}
        alt={`${project.title} ${copy.imageAltSuffix}`}
        loading="lazy"
        decoding="async"
        width={1400}
        height={826}
      />
      <ProjectPreview slug={project.slug} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-t from-scrim/70 via-transparent to-transparent"
      />
      <div
        dir={dir}
        className="project-preview-details w-[94%] max-w-[26rem] rounded-2xl bg-card/95 p-3.5 text-start shadow-[var(--shadow-soft)] backdrop-blur-md edge-panel sm:w-[92%] sm:p-6 lg:p-7"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <bdi className="font-display text-xs text-accent tabular-nums">
            {number(index + 1)} / {number(count)}
          </bdi>
          <span aria-hidden="true" className="h-3 w-px bg-border" />
          <span className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase rtl:tracking-normal">
            {copy.categories[project.category]}
          </span>
          <bdi className="ms-auto font-display text-xs text-muted-foreground tabular-nums">
            {localizeDigits(project.ref, locale)}
          </bdi>
        </div>
        <h3 className="mt-3 text-2xl leading-tight [overflow-wrap:anywhere] sm:text-3xl">
          {project.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
          {project.summary}
        </p>
        {project.stack.length ? (
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
            {project.stack.map((technology) => (
              <li key={technology} className="flex items-center gap-2 text-xs text-foreground/80">
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
                <bdi className="[overflow-wrap:anywhere]">{technology}</bdi>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span onPointerMove={pullCTA} onPointerLeave={resetCTA} className="inline-flex">
            <Link
              href={localizedProjectPath(locale, projectPath(project.slug))}
              aria-label={`${copy.viewDetails}: ${project.title}`}
              className="showcase-cta group inline-flex min-h-11 items-center gap-2 rounded-2xl border border-border bg-background/80 px-4 py-2 text-sm font-medium outline-none hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent"
            >
              {copy.viewDetails}
              <Arrow
                className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1 rtl:motion-safe:group-hover:-translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </span>
          {liveUrl ? (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${copy.liveSite}: ${project.title}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-transparent px-3 py-2 text-sm font-medium text-muted-foreground outline-none transition-colors hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent"
            >
              {copy.liveSite}
              <External className="size-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
