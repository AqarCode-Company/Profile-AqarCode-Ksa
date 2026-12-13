import { notFound } from "next/navigation";

import { About } from "@/features/about/About";
import { loadStoryboard } from "@/features/about/data";
import { Contact } from "@/features/contact/Contact";
import { projectsMetadata } from "@/features/projects/metadata";
import { ProjectsShell } from "@/features/projects/ProjectsShell";
import { ServicesPage } from "@/features/services/ServicesPage";
import { getDictionary, isLocale } from "@/i18n";

type Page = "about" | "contact" | "services";
export type StudioPageProps = { params: Promise<{ locale: string }> };

export async function studioMetadata(params: StudioPageProps["params"], page: Page) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { title, description } = getDictionary(locale).studio.pages[page];
  return projectsMetadata(locale, `/${page}`, title, description);
}

export async function StudioPage({ params, page }: StudioPageProps & { page: Page }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const storyboard = page === "about" ? await loadStoryboard() : null;

  return (
    <ProjectsShell innerPath={`/${page}`}>
      {page === "about" && storyboard ? (
        <About chapters={storyboard.chapters} />
      ) : page === "contact" ? (
        <Contact />
      ) : page === "services" ? (
        <ServicesPage locale={locale} />
      ) : null}
    </ProjectsShell>
  );
}
