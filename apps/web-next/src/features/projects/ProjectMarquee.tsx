"use client";

import type { CSSProperties } from "react";

import { useI18n } from "@/i18n/use-i18n";

import { markSrc, projectMarks } from "./marks";

type MarqueeProject = { readonly slug: string; readonly title: string; readonly version?: string };

function MarqueeItems({
  projects,
  dir,
  duplicate = false,
}: {
  projects: readonly MarqueeProject[];
  dir: "ltr" | "rtl";
  duplicate?: boolean;
}) {
  return (
    <ul
      aria-hidden={duplicate ? true : undefined}
      className="flex shrink-0 flex-nowrap items-center gap-8 pe-8 sm:gap-12 sm:pe-12"
    >
      {projects.map((project) => {
        const src = markSrc(project.slug);
        const kind = projectMarks[project.slug];
        const version = project.version?.trim() || "v1";
        return (
          <li
            key={duplicate ? `dup-${project.slug}` : project.slug}
            dir={dir}
            className="group relative flex shrink-0 items-center gap-3"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded-full border border-[var(--edge-line)] bg-card px-2.5 py-1 text-[0.65rem] font-medium tabular-nums text-muted-foreground opacity-0 shadow-[var(--shadow-soft)] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
            >
              <bdi>{version}</bdi>
            </span>
            {src && kind === "lockup" ? (
              <img
                src={src}
                alt={duplicate ? "" : project.title}
                loading="eager"
                decoding="async"
                className="h-7 w-auto opacity-70 [filter:brightness(0)] transition-opacity duration-300 group-hover:opacity-100 sm:h-9 dark:invert"
              />
            ) : null}
            {src && kind === "mark" ? (
              <>
                <img
                  src={src}
                  alt=""
                  loading="eager"
                  decoding="async"
                  className="size-5 opacity-70 [filter:brightness(0)] transition-opacity duration-300 group-hover:opacity-100 sm:size-6 dark:invert"
                />
                <span className="text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-300 group-hover:text-foreground">
                  {project.title}
                </span>
              </>
            ) : null}
            {!src ? (
              <span className="font-display text-base whitespace-nowrap text-muted-foreground transition-colors duration-300 group-hover:text-foreground">
                {project.title}
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The clients strip: a single-line infinite marquee loop of every published project's
 * logo or wordmark. Two identical tracks sit side by side so `-50%` loops seamlessly;
 * hovering or focusing pauses the track and reveals the project's version badge.
 */
export function ProjectMarquee({ projects }: { projects: readonly MarqueeProject[] }) {
  const { dir, t } = useI18n();
  if (!projects.length) return null;

  const durationSeconds = Math.max(24, projects.length * 2.6);

  return (
    <div className="mx-auto mt-10 max-w-6xl sm:mt-12">
      <div
        dir="ltr"
        className="marquee-viewport no-scrollbar overflow-x-hidden pt-10 pb-4 [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)] motion-reduce:overflow-x-auto"
      >
        <div
          className="marquee-track"
          style={{ "--marquee-duration": `${durationSeconds}s` } as CSSProperties}
        >
          <MarqueeItems projects={projects} dir={dir} />
          <MarqueeItems projects={projects} dir={dir} duplicate />
        </div>
      </div>
      <p className="sr-only">{t.projects.stripLabel}</p>
    </div>
  );
}
