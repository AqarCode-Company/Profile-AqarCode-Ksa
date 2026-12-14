import { notFound } from "next/navigation";

import { JsonLd } from "@/components/shared/JsonLd";

import { About } from "@/features/about/About";
import { loadStoryboard } from "@/features/about/data";
import { Contact } from "@/features/contact/Contact";
import { projectsMetadata } from "@/features/projects/metadata";
import { ProjectsShell } from "@/features/projects/ProjectsShell";
import { ServicesPage } from "@/features/services/ServicesPage";
import { getDictionary, isLocale } from "@/i18n";
import { getContactDetails } from "@/lib/contact-content";
import { getServiceEntriesWithContent } from "@/lib/services-content";
import { getContentPreview } from "@/lib/content-preview";
import { ContentPreviewBanner } from "@/components/shared/ContentPreviewBanner";
import { breadcrumbJsonLd } from "@/lib/structured-data";

type Page = "about" | "contact" | "services";
export type StudioPageProps = { params: Promise<{ locale: string }> };

export async function studioMetadata(params: StudioPageProps["params"], page: Page) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { title, description } = getDictionary(locale).studio.pages[page];
  const metadata = projectsMetadata(locale, `/${page}`, title, description);
  const preview = await getContentPreview();
  const isPreview =
    (page === "services" && preview?.type === "SERVICE") ||
    (page === "contact" && preview?.type === "CONTACT_DETAILS");
  return isPreview ? { ...metadata, robots: { index: false, follow: false } } : metadata;
}

export async function StudioPage({ params, page }: StudioPageProps & { page: Page }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const storyboard = page === "about" ? await loadStoryboard() : null;

  const serviceEntries = page === "services" ? await getServiceEntriesWithContent(locale) : null;
  const contactDetails = page === "contact" ? await getContactDetails(locale) : null;
  const preview = await getContentPreview();
  const previewActive =
    (page === "services" && preview?.type === "SERVICE") ||
    (page === "contact" && preview?.type === "CONTACT_DETAILS");

  const copy = getDictionary(locale);

  return (
    <ProjectsShell innerPath={`/${page}`}>
      {previewActive ? (
        <ContentPreviewBanner
          locale={locale}
          exitHref={`/api/content-preview/exit?next=/${locale}/${page}`}
        />
      ) : null}
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: copy.nav.name, path: "" },
          { name: copy.studio.pages[page].title, path: `/${page}` },
        ])}
      />
      {page === "about" && storyboard ? (
        <About chapters={storyboard.chapters} copy={copy.about} locale={locale} />
      ) : page === "contact" ? (
        <Contact details={contactDetails ?? undefined} />
      ) : page === "services" ? (
        <ServicesPage locale={locale} entries={serviceEntries ?? []} />
      ) : null}
    </ProjectsShell>
  );
}
