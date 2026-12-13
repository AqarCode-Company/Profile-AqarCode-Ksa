"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, type PointerEvent } from "react";

import { localizeDigits } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import { prefersReducedMotion, supportsFinePointer } from "@/lib/motion";

import { localizedProjectPath, projectPath } from "./paths";
import type { Project } from "./types";

const STICKY_START = 88;
const STICKY_STEP = 20;
const responsiveCovers = new Set([
  "/images/duset-hotels.webp",
  "/images/stayro.webp",
  "/images/dahab-hostel.webp",
  "/images/vingo-roll.webp",
]);

export function ShowcaseDeck({ projects }: { projects: readonly Project[] }) {
  const deck = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!("IntersectionObserver" in window) || !("ResizeObserver" in window)) return;
    const cards = [...(deck.current?.querySelectorAll<HTMLElement>(".showcase-layer") ?? [])];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.setAttribute("data-entered", "");
          reveal.unobserve(target);
        }
      },
      { rootMargin: "-50px 0px", threshold: 0 },
    );

    const updateSticky = () => {
      for (const [index, card] of cards.entries()) {
        // Don't pin a tall card if doing so would put its contents below the viewport.
        const fits =
          card.offsetHeight + STICKY_START + index * STICKY_STEP + 16 <= window.innerHeight;
        card.toggleAttribute("data-fits", fits);
      }
    };
    const resize = new ResizeObserver(updateSticky);
    updateSticky();
    window.addEventListener("resize", updateSticky);

    const updateMotion = () => {
      for (const card of cards) {
        if (motion.matches) {
          reveal.unobserve(card);
          card.removeAttribute("data-reveal");
        } else if (!card.hasAttribute("data-entered")) {
          card.setAttribute("data-reveal", "");
          reveal.observe(card);
        }
      }
    };
    updateMotion();
    motion.addEventListener("change", updateMotion);
    for (const card of cards) resize.observe(card);

    return () => {
      reveal.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", updateSticky);
      motion.removeEventListener("change", updateMotion);
    };
  }, [projects]);

  return (
    <div ref={deck} className="relative mx-auto max-w-5xl space-y-8">
      {projects.map((project, index) => (
        <div
          key={project.slug}
          className="showcase-layer"
          style={{ top: STICKY_START + index * STICKY_STEP }}
        >
          <ShowcasePanel project={project} index={index} count={projects.length} />
        </div>
      ))}
    </div>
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
  const copy = t.projects;
  const responsive = responsiveCovers.has(project.coverImage);
  const number = (value: number) => localizeDigits(String(value).padStart(2, "0"), locale);

  return (
    <article className="showcase-panel relative isolate flex min-h-[31rem] flex-col items-start justify-end overflow-hidden rounded-3xl bg-card px-3 pt-40 pb-3 shadow-[var(--shadow-soft)] edge-card [direction:ltr] sm:px-5 sm:pt-52 sm:pb-5 md:min-h-[30rem] md:p-8 lg:p-10">
      <img
        className="absolute inset-0 -z-20 h-full w-full object-cover object-top"
        src={project.coverImage}
        srcSet={
          responsive
            ? `${project.coverImage.replace(".webp", "-700.webp")} 700w, ${project.coverImage} 1400w`
            : undefined
        }
        sizes={responsive ? "(min-width: 1056px) 1024px, calc(100vw - 32px)" : undefined}
        alt={`${project.title} ${copy.imageAltSuffix}`}
        loading="lazy"
        decoding="async"
        width={1400}
        height={826}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-t from-scrim/70 via-transparent to-transparent"
      />
      <div
        dir={dir}
        className="w-[92%] max-w-[26rem] rounded-2xl bg-card/95 p-4 text-start shadow-[var(--shadow-soft)] backdrop-blur-md edge-panel sm:p-6 lg:p-7"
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
        <div className="mt-5">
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
        </div>
      </div>
    </article>
  );
}
