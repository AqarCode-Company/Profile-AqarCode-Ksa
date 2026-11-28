import { SectionHeader } from "@/components/shared/SectionHeader";

import { ProjectCard } from "./ProjectCard";
import { ProjectFilters } from "./ProjectFilters";
import { ProjectPagination } from "./ProjectPagination";
import { useProjectFilters } from "./use-project-filters";

export function Projects() {
  const { active, current, goTo, pageCount, selectFilter, visible } = useProjectFilters();

  return (
    <section id="portfolio" className="px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="01"
          eyebrow="The portfolio"
          title={
            <>
              Featured builds, <em className="not-italic text-accent">listed</em> like properties
            </>
          }
          lede="Six shipped products, from hotel and yacht booking to marketplaces and service platforms — each with a public demo you can open and explore."
          aside={<ProjectFilters active={active} onSelect={selectFilter} />}
        />

        <div className="mt-10 grid sm:mt-12 gap-8 lg:grid-cols-2">
          {visible.map((project, index) => (
            <ProjectCard key={project.title} project={project} index={index} />
          ))}
        </div>

        {pageCount > 1 ? (
          <ProjectPagination current={current} pageCount={pageCount} onGoTo={goTo} />
        ) : null}
      </div>
    </section>
  );
}
