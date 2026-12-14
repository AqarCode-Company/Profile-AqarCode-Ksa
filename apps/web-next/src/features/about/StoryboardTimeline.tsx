"use client";

import Link from "next/link";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { StickyDeck } from "@/components/shared/StickyDeck";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

import type { StoryboardFrame } from "./frames";

/**
 * The rest of the About tab: one frame per chapter, on the same sticky deck the home projects
 * section uses — each frame pins under the header, steps down behind the one before it, and
 * enters once as it comes into view. The counter reads the frame's place in the deck, the
 * label carries the sector, and the year sits where a project would show its case number,
 * only when that year is actually recorded.
 *
 * The chapters arrive newest first from the data layer, so the first card a reader sees is
 * the most recent achievement. Nothing is reordered here.
 */
export function StoryboardTimeline({
  chapters,
}: {
  readonly chapters: readonly StoryboardFrame[];
}) {
  const { t } = useI18n();
  const copy = t.about;

  return (
    <section id="storyboard" className="mt-14 sm:mt-20">
      <SectionHeader
        index={copy.index}
        eyebrow={copy.eyebrow}
        title={copy.title}
        lede={copy.lede}
      />

      <div className="mt-10">
        <StickyDeck
          items={chapters}
          itemKey={(frame) => frame.id}
          renderPanel={(frame, index, count) => (
            <StoryFramePanel frame={frame} index={index} count={count} />
          )}
        />
      </div>
    </section>
  );
}

function StoryFramePanel({
  frame,
  index,
  count,
}: {
  frame: StoryboardFrame;
  index: number;
  count: number;
}) {
  const { locale, t } = useI18n();
  const board = t.about.storyboard;
  const number = (value: number) => localizeDigits(String(value).padStart(2, "0"), locale);
  const sector = locale === "ar" ? localizeDigits(frame.sectorAr, locale) : frame.sectorEn;
  const title = locale === "ar" ? localizeDigits(frame.titleAr, locale) : frame.titleEn;
  const body = locale === "ar" ? localizeDigits(frame.bodyAr, locale) : frame.bodyEn;

  return (
    <article className="deck-panel relative isolate flex min-h-[20rem] flex-col overflow-hidden rounded-3xl bg-card p-5 text-card-foreground shadow-[var(--shadow-soft)] edge-card sm:min-h-[22rem] sm:p-8 lg:p-10">
      <span
        aria-hidden="true"
        className="grid-paper pointer-events-none absolute inset-0 opacity-25"
      />

      <div className="relative flex flex-wrap items-center gap-x-3 gap-y-1">
        <bdi className="font-display text-xs text-accent tabular-nums">
          {number(index + 1)} / {number(count)}
        </bdi>
        <span aria-hidden="true" className="h-3 w-px bg-border" />
        <span className="text-xs font-medium tracking-[0.16em] uppercase text-muted-foreground rtl:tracking-normal rtl:normal-case">
          {sector}
        </span>
        {frame.year ? (
          <bdi className="ms-auto font-mono text-xs text-muted-foreground tabular-nums">
            {localizeDigits(frame.year, locale)}
          </bdi>
        ) : null}
      </div>

      <div className="relative mt-7 max-w-3xl">
        <h3 className="text-balance text-2xl leading-snug sm:text-3xl">{title}</h3>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{body}</p>

        {frame.projects.length > 0 ? (
          <div className="mt-6">
            <p className="text-[0.56rem] tracking-[0.22em] uppercase text-muted-foreground/75 rtl:tracking-normal rtl:normal-case">
              {board.projectsLabel}
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {frame.projects.map((project) => (
                <li key={project.slug}>
                  <Link
                    href={`/${locale}/projects/${project.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-2.5 py-1 text-[0.72rem] text-foreground transition-colors duration-300 hover:border-primary hover:text-primary"
                  >
                    {locale === "ar" ? project.nameAr : project.nameEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {frame.stack.length > 0 ? (
          <p className="mt-5 font-mono text-[0.64rem] leading-relaxed text-muted-foreground">
            <span className="text-primary">
              {board.stackLabel}
              {": "}
            </span>
            {frame.stack.join(" · ")}
          </p>
        ) : null}
      </div>
    </article>
  );
}
