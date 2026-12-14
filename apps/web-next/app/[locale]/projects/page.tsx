import { notFound } from "next/navigation";

import { JsonLd } from "@/components/shared/JsonLd";

import { projectsMetadata } from "@/features/projects/metadata";
import { localizedProjectPath, projectsPath } from "@/features/projects/paths";
import { ProjectCard } from "@/features/projects/ProjectCard";
import { ProjectFilters } from "@/features/projects/ProjectFilters";
import { ProjectPagination } from "@/features/projects/ProjectPagination";
import { ProjectsNotice } from "@/features/projects/ProjectsNotice";
import { ProjectsShell } from "@/features/projects/ProjectsShell";
import {
  parseProjectFilter,
  parseProjectPage,
  selectProjects,
} from "@/features/projects/selection";
import { projectFilters } from "@/features/projects/types";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { getDictionary, isLocale } from "@/i18n";
import { readPublishedProjects } from "@/lib/published-projects";

export const dynamic = "force-dynamic";

type ProjectsPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: ProjectsPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getDictionary(locale).projects;
  return projectsMetadata(locale, projectsPath(), copy.listTitle, copy.listDescription);
}

export default async function ProjectsPage({ params, searchParams }: ProjectsPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = getDictionary(locale).projects;
  const query = await searchParams;
  const active = parseProjectFilter(query["category"]);
  const read = await readPublishedProjects(locale);
  if (!read.ok) {
    // The catalogue is down, not empty: keep the page, its nav and its footer, and say so.
    return (
      <ProjectsShell innerPath={projectsPath(active)}>
        <h1 className="text-balance text-[2.65rem] leading-[1.05] sm:text-6xl">{copy.listTitle}</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">{copy.listDescription}</p>
        <div className="mt-8">
          <ProjectsNotice>{copy.unavailable}</ProjectsNotice>
        </div>
      </ProjectsShell>
    );
  }
  const projects = read.projects;
  const { current, pageCount, visible } = selectProjects(
    projects,
    active,
    parseProjectPage(query["page"]),
  );

  const nav = getDictionary(locale).nav;

  return (
    <ProjectsShell innerPath={projectsPath(active, current)}>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: nav.name, path: "" },
          { name: copy.listTitle, path: projectsPath() },
        ])}
      />
      <h1 className="text-balance text-[2.65rem] leading-[1.05] sm:text-6xl">{copy.listTitle}</h1>
      <p className="mt-4 max-w-xl text-muted-foreground">{copy.listDescription}</p>
      <div className="mt-8">
        <ProjectFilters
          active={active}
          copy={copy}
          filters={projectFilters}
          hrefFor={(filter) => localizedProjectPath(locale, projectsPath(filter))}
        />
      </div>
      {visible.length > 0 ? (
        <div className="mt-8 flex flex-wrap justify-center gap-8">
          {visible.map((project) => (
            <div
              key={project.slug}
              className="w-full sm:w-[calc(50%-1.25rem)] lg:w-[calc(33.333%-1.5rem)]"
            >
              <ProjectCard project={project} titleLevel="h2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <ProjectsNotice>{copy.empty}</ProjectsNotice>
        </div>
      )}
      {pageCount > 1 ? (
        <ProjectPagination
          current={current}
          pageCount={pageCount}
          active={active}
          locale={locale}
        />
      ) : null}
    </ProjectsShell>
  );
}
