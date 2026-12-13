"use client";

import { sectionIndex } from "@/app/config/sections";
import Link from "next/link";
import { useMemo, useState } from "react";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/use-i18n";

import { localizedProjectPath, projectsPath } from "./paths";
import { ProjectFilters } from "./ProjectFilters";
import { ProjectsNotice } from "./ProjectsNotice";
import { selectShowcase } from "./selection";
import { ShowcaseDeck } from "./ShowcaseDeck";
import { projectCategories, type Project, type ProjectCategory, type ProjectFilter } from "./types";

export function Projects({ projects }: { projects: readonly Project[] | null }) {
  const { t, locale } = useI18n();
  const copy = t.projects;
  const [active, setActive] = useState<ProjectCategory>(projectCategories[0]);
  const visible = useMemo(() => selectShowcase(projects ?? [], active), [active, projects]);
  const select = (category: ProjectFilter) => {
    if (category !== "all") setActive(category);
  };

  return (
    <section id="portfolio" className="scroll-mt-24 px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index={sectionIndex("projects")}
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
            <ShowcaseDeck key={active} projects={visible} />
          ) : (
            <ProjectsNotice>{projects ? copy.empty : copy.unavailable}</ProjectsNotice>
          )}
        </div>
      </div>
    </section>
  );
}
