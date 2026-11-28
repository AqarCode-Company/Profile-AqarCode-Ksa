import { Reveal } from "@/components/shared/Reveal";
import { SpotlightCard } from "@/components/shared/SpotlightCard";

import type { Project } from "./types";

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <Reveal delay={index * 90} variant="reveal-blur">
      <SpotlightCard
        as="article"
        className="lift group h-full overflow-hidden rounded-4xl bg-card edge-card"
      >
        <div className="relative overflow-hidden">
          <img
            src={project.image}
            alt={project.title}
            loading="lazy"
            width={1024}
            height={768}
            className="h-64 w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-scrim/70 via-scrim/5 to-transparent opacity-80"
          />
          <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3">
            <span className="rounded-full bg-card/85 px-4 py-1.5 text-[0.68rem] tracking-[0.16em] uppercase backdrop-blur-md edge-panel">
              {project.category}
            </span>
            <span className="figure text-sm text-onmedia/85">{project.ref}</span>
          </div>
        </div>

        <div className="p-7 sm:p-8">
          <h3 className="text-2xl leading-tight">{project.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{project.summary}</p>

          <dl className="mt-7 grid grid-cols-3 gap-4 rounded-2xl bg-secondary/40 p-5 edge-panel">
            {project.specs.map((spec) => (
              <div key={spec.label}>
                <dt className="eyebrow text-[0.62rem]">{spec.label}</dt>
                <dd className="mt-1.5 text-sm leading-snug">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <ul className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((technology) => (
              <li
                key={technology}
                className="rounded-full px-3.5 py-1.5 text-xs text-muted-foreground hairline"
              >
                {technology}
              </li>
            ))}
          </ul>
        </div>
      </SpotlightCard>
    </Reveal>
  );
}
