import { notFound } from "next/navigation";

import { About } from "@/features/about/About";
import { Contact } from "@/features/contact/Contact";
import { Experience } from "@/features/experience/Experience";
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
  return (
    <ProjectsShell innerPath={`/${page}`}>
      {page === "about" ? (
        <>
          <About />
          <Experience />
        </>
      ) : page === "contact" ? (
        <Contact />
      ) : page === "services" ? (
        <ServicesPage locale={locale} />
      ) : null}
    </ProjectsShell>
  );
}
