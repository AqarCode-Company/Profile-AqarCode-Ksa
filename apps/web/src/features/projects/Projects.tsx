import { SectionHeader } from "@/components/shared/SectionHeader";
import { useI18n } from "@/i18n/use-i18n";

import { ProjectCard } from "./ProjectCard";
import { ProjectFilters } from "./ProjectFilters";
import { ProjectPagination } from "./ProjectPagination";
import { useProjectFilters } from "./use-project-filters";

export function Projects() {
  const { t } = useI18n();
  const copy = t.projects;
  const { active, current, goTo, pageCount, selectFilter, visible } = useProjectFilters();

  return (
    <section id="portfolio" className="px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index={copy.index}
          eyebrow={copy.eyebrow}
          title={
            <>
              {copy.titleLead}
              <em className="not-italic text-accent">{copy.titleEmphasis}</em>
              {copy.titleTail}
            </>
          }
          lede={copy.lede}
          aside={<ProjectFilters active={active} onSelect={selectFilter} />}
        />

        <div className="mt-10 grid sm:mt-12 gap-8 lg:grid-cols-2">
          {visible.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>

        {pageCount > 1 ? (
          <ProjectPagination current={current} pageCount={pageCount} onGoTo={goTo} />
        ) : null}
      </div>
    </section>
  );
}
