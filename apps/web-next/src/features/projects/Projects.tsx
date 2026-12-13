"use client";

import Link from "next/link";
import { useState } from "react";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/use-i18n";

import { localizedProjectPath, projectsPath } from "./paths";
import { ProjectCard } from "./ProjectCard";
import { ProjectFilters } from "./ProjectFilters";
import { ProjectsNotice } from "./ProjectsNotice";
import { selectShowcase } from "./selection";
import { projectCategories, type Project, type ProjectCategory, type ProjectFilter } from "./types";

export function Projects({ projects }: { projects: readonly Project[] | null }) {
  const { t, locale } = useI18n();
  const copy = t.projects;
  const [active, setActive] = useState<ProjectCategory>(projectCategories[0]);
  const visible = selectShowcase(projects ?? [], active);
  const select = (category: ProjectFilter) => {
    if (category !== "all") setActive(category);
  };

  return (
    <section id="portfolio" className="scroll-mt-24 px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index={copy.index}
          eyebrow={copy.eyebrow}
          title={
            <>
              {copy.titleLead}
              <em className="not-italic text-accent">{copy.titleEmphasis}</em>
            </>
          }
          lede={copy.lede}
        />
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <ProjectFilters
            active={active}
            copy={copy}
            filters={projectCategories}
            onSelect={select}
          />
          <Button asChild variant="outline" className="h-10 rounded-full">
            <Link href={localizedProjectPath(locale, projectsPath())}>{copy.viewAll}</Link>
          </Button>
        </div>
        <div className="mt-8" aria-live="polite">
          {visible.length > 0 ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          ) : (
            <ProjectsNotice>{projects ? copy.empty : copy.unavailable}</ProjectsNotice>
          )}
        </div>
      </div>
    </section>
  );
}
