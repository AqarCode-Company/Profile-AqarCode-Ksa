"use client";

import { yearsOfPractice } from "@/app/config/studio";
import { Reveal } from "@/components/shared/Reveal";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import { cn } from "@/utils/cn";

/**
 * The opening frame of the About tab: a file-style metadata row, the founder's portrait as
 * the art board, and the studio's story in a terminal panel. Kept on the brand's midnight
 * surface in both themes, because the section is meant to read as a studio file, not a page.
 */
export function Storyboard() {
  const { locale, t } = useI18n();
  const copy = t.about;
  const board = copy.storyboard;
  const years = localizeDigits(copy.years.replace("{years}", String(yearsOfPractice())), locale);

  return (
    <section id="about" className="relative">
      <div className="relative overflow-hidden rounded-4xl border border-white/10 bg-[var(--aq-midnight)] text-[var(--aq-ice)] shadow-[var(--shadow-estate)]">
        <span
          aria-hidden="true"
          className="grid-paper pointer-events-none absolute inset-0 opacity-40"
        />

        <div className="relative p-5 sm:p-8 lg:p-10">
          <Reveal
            as="dl"
            className="grid grid-cols-2 gap-x-6 gap-y-5 border-b border-white/10 pb-6 sm:grid-cols-4"
          >
            {board.meta.map((item) => (
              <div key={item.label}>
                <dt className="text-[0.6rem] tracking-[0.26em] uppercase text-white/40 rtl:tracking-normal rtl:normal-case">
                  {item.label}
                </dt>
                <dd className="mt-2 font-mono text-[0.78rem] text-white/85">{item.value}</dd>
              </div>
            ))}
          </Reveal>

          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-14">
            <Reveal delay={60} className="mx-auto w-full max-w-[30rem] lg:mx-0">
              <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#0a101c]">
                <picture className="block h-full w-full">
                  <img
                    src="/images/portrait-storyboard-1024.webp"
                    srcSet="/images/portrait-storyboard-512.webp 512w, /images/portrait-storyboard-1024.webp 1024w"
                    sizes="(min-width:1024px) 34vw, 92vw"
                    alt={copy.portraitAlt}
                    width={1024}
                    height={1024}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="aspect-square w-full object-cover object-[50%_8%]"
                  />
                </picture>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1220] via-[#0b1220]/10 to-transparent"
                />
                <span className="absolute bottom-3 start-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[0.56rem] tracking-[0.2em] uppercase text-white/75 backdrop-blur">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[var(--aq-amber)]"
                  />
                  Ctrl C + V
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 top-3 flex justify-between text-[0.6rem] text-white/25"
                >
                  <span>+</span>
                  <span>+</span>
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-between text-[0.6rem] text-white/25"
                >
                  <span>+</span>
                  <span>+</span>
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {board.keycaps.map((key) => (
                  <span key={key} className="storyboard-key">
                    {key}
                  </span>
                ))}
              </div>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[0.66rem] leading-relaxed text-white/45">
                <span className="font-display text-sm tabular-nums text-[var(--aq-teal)]">
                  {years}
                </span>
                <span>{copy.yearsNote}</span>
              </p>
            </Reveal>

            <Reveal delay={120} className="lg:pt-1">
              <p className="text-[0.62rem] tracking-[0.3em] uppercase text-[var(--aq-amber)] rtl:tracking-normal rtl:normal-case">
                {board.eyebrow}
              </p>
              <h1 className="storyboard-serif mt-4 text-balance text-[2.5rem] leading-[1.03] sm:text-[3.3rem] lg:text-[3.6rem]">
                {board.headline}
              </h1>

              <figure className="mt-7 overflow-hidden rounded-2xl border border-white/12 bg-[#080e18]">
                <figcaption className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
                  <span className="flex items-center gap-2 font-mono text-[0.64rem] text-white/50">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[var(--aq-teal)]"
                    />
                    Story_Description.txt
                  </span>
                  <span aria-hidden="true" className="font-mono text-[0.66rem] text-white/30">
                    — ▢ ✕
                  </span>
                </figcaption>
                <div className="space-y-3 p-4 font-mono text-[0.74rem] leading-[1.85] text-white/70 sm:text-[0.78rem]">
                  {board.story.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </figure>

              <div className="mt-4 flex items-center gap-3">
                <span className="shrink-0 font-mono text-[0.64rem] tracking-[0.16em] text-[var(--aq-teal)]">
                  &gt; {board.progressLabel}
                </span>
                <span aria-hidden="true" className="flex flex-1 gap-1">
                  {Array.from({ length: 16 }, (_, index) => (
                    <span
                      key={index}
                      className={cn(
                        "h-2.5 flex-1 rounded-[2px] bg-[var(--aq-teal)]/80",
                        index === 15 && "animate-pulse bg-[var(--aq-teal)]",
                      )}
                    />
                  ))}
                </span>
                <span className="shrink-0 font-mono text-[0.6rem] text-white/45">
                  {board.progressNote}
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
