"use client";

import { useI18n } from "@/i18n/use-i18n";

import { markSrc, projectMarks } from "./marks";

type MarqueeProject = { readonly slug: string; readonly title: string };

/**
 * The clients strip: one item per published project, using the logo from that project's
 * own deployment. Projects whose site has no logo fall back to a wordmark in the site's
 * display face, so the strip keeps one rhythm either way.
 */
export function ProjectMarquee({ projects }: { projects: readonly MarqueeProject[] }) {
  const { t } = useI18n();
  if (!projects.length) return null;

  const items = [...projects, ...projects];

  return (
    <div className="mt-10 border-t border-[var(--edge-line)] py-6 sm:mt-12">
      <div className="mask-fade-x overflow-hidden">
        <div className="marquee-track flex w-max items-center gap-14 pe-14">
          {items.map((project, i) => {
            const src = markSrc(project.slug);
            const kind = projectMarks[project.slug];
            const duplicate = i >= projects.length;
            return (
              <span
                key={`${project.slug}-${i}`}
                aria-hidden={duplicate || undefined}
                className="flex shrink-0 items-center gap-3"
              >
                {src && kind === "lockup" ? (
                  <img
                    src={src}
                    alt={duplicate ? "" : project.title}
                    loading="lazy"
                    decoding="async"
                    className="h-9 w-auto opacity-70 [filter:brightness(0)] transition-opacity duration-300 hover:opacity-100 dark:invert"
                  />
                ) : null}
                {src && kind === "mark" ? (
                  <>
                    <img
                      src={src}
                      alt=""
                      loading="lazy"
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
      <p className="sr-only">{t.projects.stripLabel}</p>
    </div>
  );
}
