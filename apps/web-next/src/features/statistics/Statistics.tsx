"use client";

import { Figure } from "@/components/shared/Figure";
import { Reveal } from "@/components/shared/Reveal";
import { ProjectMarquee } from "@/features/projects/ProjectMarquee";
import { useI18n } from "@/i18n/use-i18n";

export function Statistics({
  projects,
  years,
}: {
  projects: readonly { readonly slug: string; readonly title: string }[];
  years: number;
}) {
  const { t } = useI18n();
  // Years of practice come from the start year in app/config/studio.ts, never from copy.
  const stats = t.impact.stats.map((stat) => ({
    ...stat,
    value: stat.value.replace("{years}", String(years)),
  }));

  const verticalSeam = (i: number) =>
    i === 0 ? "hidden" : i === 2 ? "hidden lg:block" : "hidden sm:block";

  return (
    <section aria-label={t.impact.label} className="relative px-4 pt-10 pb-4 sm:pt-14">
      <div className="mx-auto max-w-6xl">
        <Reveal
          className="spotlight grid overflow-hidden rounded-4xl bg-card edge-card sm:grid-cols-2 lg:grid-cols-4"
          stagger={90}
        >
          {stats.map((s, i) => (
            <div key={s.label} className="group relative px-7 py-9">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-3xl bg-secondary/40 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-8 start-0 w-px bg-[var(--edge-seam)] ${verticalSeam(i)}`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-[var(--edge-seam)] ${
                  i < 2 ? "hidden" : "hidden sm:block lg:hidden"
                }`}
              />
              <div className="relative z-10">
                <p className="flex items-baseline gap-1">
                  <Figure value={s.value} className="text-5xl text-primary" />
                  <span className="font-display tabular-nums tracking-[-0.03em] text-xl text-accent">
                    {s.unit}
                  </span>
                </p>
                <p className="mt-4 text-sm leading-snug">{s.label}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{s.note}</p>
                <span
                  aria-hidden="true"
                  className="mt-5 block h-px w-8 origin-left bg-accent transition-transform duration-500 ease-out group-hover:scale-x-[3] motion-reduce:transition-none rtl:origin-right"
                />
              </div>
            </div>
          ))}
        </Reveal>
      </div>

      <ProjectMarquee projects={projects} />
    </section>
  );
}
