"use client";

import { useI18n } from "@/i18n/use-i18n";

import { markSrc, projectMarks } from "./marks";

type MarqueeProject = { readonly slug: string; readonly title: string; readonly version?: string };

/**
 * The clients strip: one item per published project, using the logo from that project's
 * own deployment. Projects whose site has no logo fall back to a wordmark in the site's
 * display face, so the strip keeps one rhythm either way.
 *
 * The row stands still. A moving row is the only thing that can leave a logo half outside
 * the edge, so every logo here is whole: the row wraps to as many lines as the width needs
 * and nothing is clipped or faded at either end. Hovering a logo raises its version badge.
 */
export function ProjectMarquee({ projects }: { projects: readonly MarqueeProject[] }) {
  const { t } = useI18n();
  if (!projects.length) return null;

  return (
    <div className="mx-auto mt-10 max-w-6xl py-6 sm:mt-12">
      <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-7 sm:gap-x-12 sm:gap-y-9">
        {projects.map((project) => {
          const src = markSrc(project.slug);
          const kind = projectMarks[project.slug];
          const version = project.version?.trim() || "v1";
          return (
            <li key={project.slug} className="group relative flex items-center gap-3">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-7 start-1/2 -translate-x-1/2 rounded-full border border-[var(--edge-line)] bg-card px-2.5 py-1 text-[0.65rem] font-medium tabular-nums text-muted-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
              >
                <bdi>{version}</bdi>
              </span>
              {src && kind === "lockup" ? (
                <img
                  src={src}
                  alt={project.title}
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
                    className="size-5 opacity-70 [filter:brightness(0)] sm:size-6 dark:invert"
                  />
                  <span className="text-sm font-medium whitespace-nowrap text-muted-foreground">
                    {project.title}
                  </span>
                </>
              ) : null}
              {!src ? (
                <span className="font-display text-base whitespace-nowrap text-muted-foreground">
                  {project.title}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="sr-only">{t.projects.stripLabel}</p>
    </div>
  );
}
