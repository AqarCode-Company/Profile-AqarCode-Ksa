import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/shared/JsonLd";
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { projectsMetadata } from "@/features/projects/metadata";
import { localizedProjectPath, projectPath, projectsPath } from "@/features/projects/paths";
import { ProjectsNotice } from "@/features/projects/ProjectsNotice";
import { coverSrcSet } from "@/features/projects/covers";
import { ProjectsShell } from "@/features/projects/ProjectsShell";
import { breadcrumbJsonLd, projectJsonLd } from "@/lib/structured-data";
import { getDictionary, isLocale } from "@/i18n";
import { readPublishedProject } from "@/lib/published-projects";

export const dynamic = "force-dynamic";

type ProjectPageProps = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: ProjectPageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const read = await readPublishedProject(locale, slug);
  // A catalogue that cannot be read is not a missing project: no index, and no false 404.
  if (!read.ok) {
    return { title: getDictionary(locale).projects.unavailable, robots: { index: false } };
  }
  const project = read.project;
  if (!project) notFound();
  return projectsMetadata(
    locale,
    projectPath(slug),
    project.title,
    project.summary,
    project.coverImage,
  );
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const read = await readPublishedProject(locale, slug);
  if (!read.ok) {
    // Keep the page, its nav and its footer: the project is unreadable, not gone.
    const copy = getDictionary(locale).projects;
    return (
      <ProjectsShell innerPath={projectPath(slug)}>
        <h1 className="text-balance text-[2.65rem] leading-[1.05] sm:text-6xl">{copy.listTitle}</h1>
        <div className="mt-8">
          <ProjectsNotice>{copy.unavailable}</ProjectsNotice>
        </div>
      </ProjectsShell>
    );
  }

  const project = read.project;
  if (!project) notFound();

  const copy = getDictionary(locale).projects;
  const BackArrow = locale === "ar" ? ArrowRight : ArrowLeft;
  const ExternalArrow = locale === "ar" ? ArrowUpLeft : ArrowUpRight;
  const demoUrl = project.demoUrl && /^https?:\/\//i.test(project.demoUrl) ? project.demoUrl : null;

  const version = project.version?.trim() || "v1";
  const components = project.components ?? [];
  // The API resolves and filters relations; the site never adds one of its own.
  const related = project.related ?? [];
  const overview =
    project.description && project.description.trim() !== project.summary.trim()
      ? project.description
      : null;

  const facts = [
    { label: copy.versionLabel, value: version },
    { label: copy.technologies, value: String(project.stack.length) },
    { label: copy.statusLabel, value: demoUrl ? copy.liveNow : copy.previewOnly },
  ];

  const nav = getDictionary(locale).nav;

  return (
    <ProjectsShell innerPath={projectPath(slug)}>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, [
            { name: nav.name, path: "" },
            { name: copy.listTitle, path: projectsPath() },
            { name: project.title, path: projectPath(slug) },
          ]),
          projectJsonLd(locale, {
            slug,
            title: project.title,
            summary: project.summary,
            coverImage: project.coverImage,
            demoUrl,
          }),
        ]}
      />
      <Button asChild variant="outline" className="h-10 rounded-full">
        <Link href={localizedProjectPath(locale, projectsPath())}>
          <BackArrow aria-hidden="true" />
          {copy.backToProjects}
        </Link>
      </Button>

      <article className="mt-7">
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
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {demoUrl ? (
              <Button asChild className="h-10 rounded-full">
                <a href={demoUrl} target="_blank" rel="noopener noreferrer">
                  {copy.liveSite}
                  <ExternalArrow aria-hidden="true" />
                </a>
              </Button>
            ) : null}
            <Button asChild variant="outline" className="h-10 rounded-full">
              <Link href={localizedProjectPath(locale, projectsPath())}>{copy.viewAll}</Link>
            </Button>
          </div>
        </header>

        <div className="mt-8 overflow-hidden rounded-4xl bg-card edge-card">
          <img
            src={project.coverImage}
            srcSet={coverSrcSet(project.coverImage)}
            sizes={
              coverSrcSet(project.coverImage) ? "(min-width: 1024px) 1024px, 100vw" : undefined
            }
            alt={`${project.title} ${copy.imageAltSuffix}`}
            className="aspect-[1400/826] w-full object-cover"
            width={1400}
            height={826}
            decoding="async"
            fetchPriority="high"
          />
        </div>

        <dl className="mt-8 grid gap-4 sm:grid-cols-3">
          {facts.map((fact) => (
            <div
              key={fact.label}
              className="rounded-2xl border border-[var(--edge-line)] px-5 py-4"
            >
              <dt className="text-[0.68rem] tracking-[0.16em] text-muted-foreground uppercase rtl:tracking-normal">
                {fact.label}
              </dt>
              <dd className="mt-1 font-display text-lg tabular-nums">{fact.value}</dd>
            </div>
          ))}
        </dl>

        {overview ? (
          <section className="mt-10 max-w-3xl border-t border-[var(--edge-line)] pt-7">
            <h2 className="text-2xl">{copy.projectOverview}</h2>
            <p className="mt-3 whitespace-pre-wrap leading-relaxed text-muted-foreground">
              {overview}
            </p>
          </section>
        ) : null}

        {components.length > 0 ? (
          <section className="mt-10 border-t border-[var(--edge-line)] pt-7">
            <h2 className="text-2xl">{copy.components}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {components.map((component) => (
                <div key={component.name} className="rounded-2xl bg-card p-5 edge-card">
                  <h3 className="text-lg leading-snug">{component.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {component.description}
                  </p>
                  {component.tech.length > 0 ? (
                    <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5">
                      {component.tech.map((technology) => (
                        <li
                          key={technology}
                          className="text-[0.7rem] tracking-[0.1em] text-muted-foreground/80 uppercase rtl:tracking-normal"
                        >
                          <bdi>{technology}</bdi>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {project.stack.length > 0 ? (
          <section className="mt-10 border-t border-[var(--edge-line)] pt-7">
            <h2 className="text-2xl">{copy.technologies}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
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

        {related.length > 0 ? (
          <section className="mt-12 border-t border-[var(--edge-line)] pt-7">
            <h2 className="text-2xl">{copy.relatedProjects}</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={localizedProjectPath(locale, projectPath(item.slug))}
                  className="group flex flex-col overflow-hidden rounded-3xl bg-card transition-colors hover:text-accent edge-card"
                >
                  <span className="relative block aspect-[1400/826] overflow-hidden">
                    {item.coverImage ? (
                      <img
                        src={item.coverImage}
                        srcSet={coverSrcSet(item.coverImage)}
                        sizes={
                          coverSrcSet(item.coverImage)
                            ? "(max-width: 768px) 100vw, 540px"
                            : undefined
                        }
                        alt={`${item.title} ${copy.imageAltSuffix}`}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                        loading="lazy"
                        decoding="async"
                        width={1400}
                        height={826}
                      />
                    ) : null}
                  </span>
                  <span className="flex flex-1 flex-col p-5">
                    <span className="flex items-center gap-2 text-[0.65rem] tracking-[0.14em] uppercase rtl:tracking-normal">
                      {item.label ? (
                        <span className="text-muted-foreground">{item.label}</span>
                      ) : null}
                      <bdi className="ms-auto font-display text-muted-foreground tabular-nums">
                        {item.version}
                      </bdi>
                    </span>
                    <span className="mt-2 text-lg leading-snug">{item.title}</span>
                    <span className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {item.summary}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </ProjectsShell>
  );
}
