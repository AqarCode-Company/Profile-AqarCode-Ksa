import type { MetadataRoute } from "next";

import { siteConfig } from "@/app/config/site";
import { sitemapEntries } from "@/features/projects/sitemap";
import { DEFAULT_LOCALE } from "@/i18n";
import { listPublishedProjects } from "@/lib/published-projects";

/** Reads the database per request so a project published in the dashboard appears without a deploy. */
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await listPublishedProjects(DEFAULT_LOCALE)
    .then((projects) => projects.map((project) => project.slug))
    .catch((error: unknown) => {
      console.error("Sitemap could not load projects", error);
      return [];
    });

  return sitemapEntries(siteConfig.url, slugs);
}
