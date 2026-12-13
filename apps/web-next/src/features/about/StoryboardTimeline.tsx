"use client";

import Link from "next/link";

import { Reveal } from "@/components/shared/Reveal";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

import type { StoryboardFrame } from "./frames";

/**
 * The rest of the About tab: one frame per chapter, each with the sector it belongs to,
 * the year when that year is actually recorded, the builds that chapter shipped, and the
 * stack they run on. Chips link to the project pages that already exist.
 */
export function StoryboardTimeline({
  chapters,
}: {
  readonly chapters: readonly StoryboardFrame[];
}) {
  const { locale, t } = useI18n();
  const copy = t.about;
  const board = copy.storyboard;

  return (
    <section id="storyboard" className="mt-14 sm:mt-20">
      <SectionHeader
        index={copy.index}
        eyebrow={copy.eyebrow}
        title={copy.title}
        lede={copy.lede}
      />

      <ol className="mt-10 space-y-4 sm:space-y-5">
        {chapters.map((frame, index) => (
          <li key={frame.id}>
            <Reveal delay={index * 30} className="grid gap-3 sm:grid-cols-[5rem_1fr] sm:gap-6">
              <div className="flex items-center gap-3 sm:block sm:pt-5">
                <span className="text-[0.58rem] tracking-[0.22em] uppercase text-muted-foreground rtl:tracking-normal rtl:normal-case">
                  {board.frameLabel}
                </span>
                <span className="font-display text-2xl tabular-nums text-accent sm:mt-1 sm:block">
                  {localizeDigits(String(index + 1).padStart(2, "0"), locale)}
                </span>
              </div>

              <article className="relative overflow-hidden rounded-3xl border border-white/10 bg-[var(--aq-midnight)] p-5 text-[var(--aq-ice)] sm:p-6">
                <span
                  aria-hidden="true"
                  className="grid-paper pointer-events-none absolute inset-0 opacity-25"
                />
                <div className="relative">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="rounded-full border border-white/15 px-2.5 py-1 font-mono text-[0.56rem] tracking-[0.18em] uppercase text-white/60">
                      {locale === "ar" ? frame.sectorAr : frame.sectorEn}
                    </span>
                    {frame.year ? (
                      <span className="font-mono text-[0.72rem] text-[var(--aq-amber)]">
                        {localizeDigits(frame.year, locale)}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-4 text-balance text-xl leading-snug sm:text-2xl">
                    {locale === "ar" ? frame.titleAr : frame.titleEn}
                  </h3>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/65">
                    {locale === "ar" ? frame.bodyAr : frame.bodyEn}
                  </p>

                  {frame.projects.length > 0 ? (
                    <div className="mt-5">
                      <p className="text-[0.56rem] tracking-[0.22em] uppercase text-white/35 rtl:tracking-normal rtl:normal-case">
                        {board.projectsLabel}
                      </p>
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {frame.projects.map((project) => (
                          <li key={project.slug}>
                            <Link
                              href={`/${locale}/projects/${project.slug}`}
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[0.72rem] text-white/75 transition-colors duration-300 hover:border-[var(--aq-teal)]/60 hover:text-white"
                            >
                              {locale === "ar" ? project.nameAr : project.nameEn}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {frame.stack.length > 0 ? (
                    <p className="mt-4 font-mono text-[0.64rem] leading-relaxed text-white/40">
                      <span className="text-[var(--aq-teal)]/70">
                        {board.stackLabel}
                        {": "}
                      </span>
                      {frame.stack.join(" · ")}
                    </p>
                  ) : null}
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
