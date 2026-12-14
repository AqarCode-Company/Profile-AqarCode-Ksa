"use client";

import { yearsOfPractice } from "@/app/config/studio";
import { useReveal } from "@/hooks/use-reveal";
import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";

import { usePointerTilt, useTypewriter } from "./motion";

const SEGMENTS = 16;
const META_STAGGER = 90;
const SEGMENT_STAGGER = 80;
const TYPE_MS = 6;

/**
 * The opening frame of the About tab: a file-style metadata row, the founder's portrait as
 * the art board, and the studio's story in a terminal panel. Kept on the brand's midnight
 * surface in both themes, because the section is meant to read as a studio file, not a page.
 *
 * Motion starts when the section first comes into view: the metadata row staggers in, the
 * story types itself out with one caret at the end, and the bar fills to sixteen builds
 * while it types. The panel reserves the height of the finished text, so nothing moves as
 * the words land. Everything here is off under prefers-reduced-motion.
 */
export function Storyboard() {
  const { locale, t } = useI18n();
  const copy = t.about;
  const board = copy.storyboard;
  const years = localizeDigits(copy.years.replace("{years}", String(yearsOfPractice())), locale);

  const { ref: frameRef, visible } = useReveal<HTMLDivElement>();
  const tilt = usePointerTilt<HTMLDivElement>(5);
  const { count, done } = useTypewriter(board.story, visible, TYPE_MS);

  let cursor = 0;
  const typed = board.story.map((paragraph) => {
    const start = cursor;
    cursor += paragraph.length;
    return paragraph.slice(0, Math.max(0, Math.min(paragraph.length, count - start)));
  });
  const typingIndex = done
    ? board.story.length - 1
    : Math.max(
        0,
        board.story.findIndex((paragraph, index) => (typed[index] ?? "").length < paragraph.length),
      );

  return (
    <section id="about" className="relative">
      <div
        ref={frameRef}
        className="relative overflow-hidden rounded-4xl bg-card text-card-foreground shadow-[var(--shadow-estate)] edge-card"
      >
        <span
          aria-hidden="true"
          className="grid-paper pointer-events-none absolute inset-0 opacity-40"
        />

        <div className="relative p-5 sm:p-8 lg:p-10">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-b border-border pb-6 sm:grid-cols-4">
            {board.meta.map((item, index) => (
              <div
                key={item.label}
                className="storyboard-meta-item"
                style={{ animationDelay: `${index * META_STAGGER}ms` }}
              >
                <dt className="text-[0.6rem] tracking-[0.26em] uppercase text-muted-foreground rtl:tracking-normal rtl:normal-case">
                  {item.label}
                </dt>
                <dd className="mt-2 font-mono text-[0.78rem] text-foreground [overflow-wrap:anywhere]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-14">
            <div
              className="storyboard-enter mx-auto w-full max-w-[30rem] lg:mx-0"
              data-visible={visible}
              style={{ transitionDelay: "120ms" }}
            >
              <div
                ref={tilt.ref}
                onPointerMove={tilt.onPointerMove}
                onPointerLeave={tilt.onPointerLeave}
                className="storyboard-tilt relative overflow-hidden rounded-3xl border border-border bg-secondary"
              >
                <picture className="block h-full w-full">
                  <source
                    type="image/avif"
                    srcSet="/images/about-portrait-art-640.avif 640w, /images/about-portrait-art-768.avif 768w, /images/about-portrait-art-1024.avif 1024w"
                    sizes="(min-width:1024px) 34vw, 92vw"
                  />
                  <source
                    type="image/webp"
                    srcSet="/images/about-portrait-art-640.webp 640w, /images/about-portrait-art-768.webp 768w, /images/about-portrait-art-1024.webp 1024w"
                    sizes="(min-width:1024px) 34vw, 92vw"
                  />
                  <img
                    src="/images/about-portrait-art-1024.jpg"
                    srcSet="/images/about-portrait-art-640.jpg 640w, /images/about-portrait-art-768.jpg 768w, /images/about-portrait-art-1024.jpg 1024w"
                    sizes="(min-width:1024px) 34vw, 92vw"
                    alt={copy.portraitAlt}
                    width={1024}
                    height={1024}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="aspect-square w-full object-cover object-center"
                  />
                </picture>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--aq-midnight)]/75 via-transparent to-transparent"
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

              <div dir="ltr" className="mt-4 flex flex-wrap items-center gap-2">
                {board.keycaps.map((key) => (
                  <span key={key} className="storyboard-key">
                    {key}
                  </span>
                ))}
              </div>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[0.66rem] leading-relaxed text-muted-foreground">
                <span className="font-display text-sm tabular-nums text-primary">{years}</span>
                <span>{copy.yearsNote}</span>
              </p>
            </div>

            <div
              className="storyboard-enter lg:pt-1"
              data-visible={visible}
              style={{ transitionDelay: "220ms" }}
            >
              <p className="text-[0.62rem] tracking-[0.3em] uppercase text-accent rtl:tracking-normal rtl:normal-case">
                {board.eyebrow}
              </p>
              <h1 className="storyboard-serif mt-4 text-balance text-[2.5rem] leading-[1.03] sm:text-[3.3rem] lg:text-[3.6rem]">
                {board.headline}
              </h1>

              <figure className="mt-7 overflow-hidden rounded-2xl border border-border bg-secondary/45">
                <figcaption className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
                  <span className="flex items-center gap-2 font-mono text-[0.64rem] text-muted-foreground">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Story_Description.txt
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-[0.66rem] text-muted-foreground/60"
                  >
                    — ▢ ✕
                  </span>
                </figcaption>

                {/* The full text stays in the document for screen readers and for the panel's
                    height; the visible copy is the same text, typed. */}
                <div className="relative p-4 font-mono text-[0.74rem] leading-[1.85] text-foreground/85 sm:text-[0.78rem]">
                  <p className="sr-only">{board.story.join(" ")}</p>
                  <div aria-hidden="true" className="invisible space-y-3">
                    {board.story.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                  <div aria-hidden="true" className="absolute inset-0 space-y-3 p-4">
                    {typed.map((text, index) => (
                      <p key={board.story[index]}>
                        {text}
                        {index === typingIndex ? (
                          <span className="storyboard-caret" data-done={done} />
                        ) : null}
                      </p>
                    ))}
                  </div>
                </div>
              </figure>

              <div className="mt-4 flex items-center gap-3">
                <span className="shrink-0 font-mono text-[0.64rem] tracking-[0.16em] text-primary">
                  &gt; {board.progressLabel}
                </span>
                <span aria-hidden="true" className="flex flex-1 gap-1">
                  {Array.from({ length: SEGMENTS }, (_, index) => (
                    <span
                      key={index}
                      className="storyboard-segment"
                      data-filled={visible}
                      style={{ transitionDelay: `${index * SEGMENT_STAGGER}ms` }}
                    />
                  ))}
                </span>
                <span className="shrink-0 font-mono text-[0.6rem] text-muted-foreground">
                  {board.progressNote}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
