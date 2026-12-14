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
import { getServiceEntriesWithContent, getServiceEntriesForPreview } from "@/lib/services-content";
import { getCurrentAdmin } from "@/lib/admin-session";
import { breadcrumbJsonLd } from "@/lib/structured-data";

type Page = "about" | "contact" | "services";
export type StudioPageProps = { params: Promise<{ locale: string }> };

export async function studioMetadata(params: StudioPageProps["params"], page: Page) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { title, description } = getDictionary(locale).studio.pages[page];
  return projectsMetadata(locale, `/${page}`, title, description);
}

export async function StudioPage({
  params,
  page,
  searchParams,
}: StudioPageProps & {
  page: Page;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const storyboard = page === "about" ? await loadStoryboard() : null;

  // A draft is only ever rendered for a signed-in admin who asked for it with ?preview, and
  // never on the public path: the same page, one flag, and the flag needs a session.
  let serviceEntries = page === "services" ? await getServiceEntriesWithContent(locale) : null;
  if (page === "services" && searchParams) {
    const query = await searchParams;
    if (query["preview"] !== undefined && (await getCurrentAdmin())) {
      serviceEntries = await getServiceEntriesForPreview(locale);
    }
  }

  const contactDetails = page === "contact" ? await getContactDetails(locale) : null;

  const copy = getDictionary(locale);

  return (
    <ProjectsShell innerPath={`/${page}`}>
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
