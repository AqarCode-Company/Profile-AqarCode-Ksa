"use client";

import { useI18n } from "@/i18n/use-i18n";

import { markSrc, projectMarks } from "./marks";

type MarqueeProject = { readonly slug: string; readonly title: string; readonly version?: string };

/**
 * The clients strip: one item per published project, using the logo from that project's
 * own deployment. Projects whose site has no logo fall back to a wordmark in the site's
 * display face, so the strip keeps one rhythm either way.
 *
 * The strip is two identical sets in one row, translated by exactly half its own width, so
 * the loop has no seam. Nothing pauses it: hovering a logo raises its version badge instead.
 */
export function ProjectMarquee({ projects }: { projects: readonly MarqueeProject[] }) {
  const { t } = useI18n();
  if (!projects.length) return null;

  const items = [...projects, ...projects];

  return (
    <div className="mt-10 py-6 sm:mt-12">
      <div className="relative">
        {/* The row moves, so its edges get a wide soft fade and a curtain in the page's own
            colour: a logo comes in and goes out of view rather than being cut mid-word. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-0 z-10 w-20 bg-[linear-gradient(to_right,var(--background)_0,var(--background)_55%,transparent_100%)] sm:w-36"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 end-0 z-10 w-20 bg-[linear-gradient(to_left,var(--background)_0,var(--background)_55%,transparent_100%)] sm:w-36"
        />
        <div className="mask-fade-x overflow-hidden">
          <div className="marquee-track flex w-max items-center gap-14 pe-14">
            {items.map((project, i) => {
              const src = markSrc(project.slug);
              const kind = projectMarks[project.slug];
              const duplicate = i >= projects.length;
              const version = project.version?.trim() || "v1";
              return (
                <span
                  key={`${project.slug}-${i}`}
                  aria-hidden={duplicate || undefined}
                  className="group relative flex shrink-0 items-center gap-3"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-7 start-1/2 -translate-x-1/2 rounded-full border border-[var(--edge-line)] bg-card px-2.5 py-1 text-[0.65rem] font-medium tabular-nums text-muted-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
                  >
                    <bdi>{version}</bdi>
                  </span>
                  {src && kind === "lockup" ? (
                    <img
                      src={src}
                      alt={duplicate ? "" : project.title}
                      loading="eager"
                      decoding="async"
                      className="h-9 w-auto opacity-70 [filter:brightness(0)] transition-opacity duration-300 group-hover:opacity-100 dark:invert"
                    />
                  ) : null}
                  {src && kind === "mark" ? (
                    <>
                      <img
                        src={src}
                        alt=""
                        loading="eager"
                        decoding="async"
                        className="size-6 opacity-70 [filter:brightness(0)] dark:invert"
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
                </span>
              );
            })}
          </div>
        </div>
      </div>
      <p className="sr-only">{t.projects.stripLabel}</p>
    </div>
  );
}
