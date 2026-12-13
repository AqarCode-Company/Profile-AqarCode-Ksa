import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { projectsMetadata } from "@/features/projects/metadata";
import { localizedProjectPath, projectPath, projectsPath } from "@/features/projects/paths";
import { ProjectsShell } from "@/features/projects/ProjectsShell";
import { getDictionary, isLocale } from "@/i18n";
import { findPublishedProject } from "@/lib/published-projects";

export const dynamic = "force-dynamic";

type ProjectPageProps = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: ProjectPageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const project = await findPublishedProject(locale, slug);
  if (!project) notFound();
  return projectsMetadata(locale, projectPath(slug), project.title, project.summary);
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const project = await findPublishedProject(locale, slug);
  if (!project) notFound();

  const copy = getDictionary(locale).projects;
  const BackArrow = locale === "ar" ? ArrowRight : ArrowLeft;
  const ExternalArrow = locale === "ar" ? ArrowUpLeft : ArrowUpRight;
  const demoUrl = project.demoUrl && /^https?:\/\//i.test(project.demoUrl) ? project.demoUrl : null;

  return (
    <ProjectsShell innerPath={projectPath(slug)}>
      <Button asChild variant="outline" className="h-10 rounded-full">
        <Link href={localizedProjectPath(locale, projectsPath())}>
          <BackArrow aria-hidden="true" />
          {copy.backToProjects}
        </Link>
      </Button>
      <article className="mt-7">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center">
          <header>
            <Link
              href={localizedProjectPath(locale, projectsPath(project.category))}
              className="inline-flex rounded-full bg-card px-4 py-2 text-xs uppercase tracking-[0.12em] transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none edge-panel rtl:tracking-normal"
            >
              {copy.categories[project.category]}
            </Link>
            <h1 className="mt-5 text-balance text-[2.65rem] leading-[1.05] sm:text-6xl">
              {project.title}
            </h1>
            <p className="mt-4 max-w-prose leading-relaxed text-muted-foreground">
              {project.summary}
            </p>
            {demoUrl ? (
              <Button asChild className="mt-6 h-10 rounded-full">
                <a href={demoUrl} target="_blank" rel="noopener noreferrer">
                  {copy.viewDemo}
                  <ExternalArrow aria-hidden="true" />
                </a>
              </Button>
            ) : null}
          </header>
          <div className="overflow-hidden rounded-4xl bg-card edge-card">
            <img
              src={project.coverImage}
              alt={`${project.title} ${copy.imageAltSuffix}`}
              className="aspect-[1400/826] w-full object-cover"
              width={1400}
              height={826}
            />
          </div>
        </div>
        {project.description && project.description.trim() !== project.summary.trim() ? (
          <section className="mt-10 max-w-3xl border-t border-[var(--edge-line)] pt-7">
            <h2 className="text-2xl">{copy.projectOverview}</h2>
            <p className="mt-3 whitespace-pre-wrap leading-relaxed text-muted-foreground">
              {project.description}
            </p>
          </section>
        ) : null}
        {project.stack.length > 0 ? (
          <section className="mt-8">
            <h2 className="text-xl">{copy.technologies}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {project.stack.map((technology) => (
                <li
                  key={technology}
                  className="rounded-full border border-[var(--edge-line)] px-3.5 py-1.5 text-xs text-muted-foreground"
                >
                  <bdi>{technology}</bdi>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    </ProjectsShell>
  );
}
