import { prisma } from "@/lib/prisma";

import { storyboardFrames, type StoryboardFrame, type StoryboardProject } from "./frames";

export type StoryboardModel = {
  readonly chapters: readonly StoryboardFrame[];
  /** Where the tab's chapters came from, so the page can be trusted without reading the database. */
  readonly source: "dashboard" | "fallback";
};

type ChapterRow = {
  slug: string;
  year: string | null;
  sectorEn: string;
  sectorAr: string;
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
  projects: string[];
  stack: string[];
};

/**
 * The dashboard's StoryChapter rows, published only, newest first.
 *
 * The dashboard records the chapters in their true sequence (sortOrder ascending) and the
 * admin API still reads them that way. This page asks for the reverse, so the most recent
 * achievement is the first card a reader meets without any view code reordering anything.
 *
 * Project slugs are resolved against the catalogue here so a chip always links to a page
 * that exists and carries that project's own bilingual name. A missing table is an expected
 * state before the migration lands, not an error: the frames file covers it.
 */
async function fromDashboard(): Promise<StoryboardFrame[] | null> {
  const rows = await prisma.storyChapter.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "desc" }, { titleEn: "asc" }],
    select: {
      slug: true,
      year: true,
      sectorEn: true,
      sectorAr: true,
      titleEn: true,
      titleAr: true,
      bodyEn: true,
      bodyAr: true,
      projects: true,
      stack: true,
    },
  });
  if (!rows.length) return null;

  const chapters = rows as ChapterRow[];
  const slugs = [...new Set(chapters.flatMap((chapter) => chapter.projects))];
  const catalogue = slugs.length
    ? await prisma.project.findMany({
        where: { slug: { in: slugs } },
        select: { slug: true, titleEn: true, titleAr: true },
      })
    : [];
  const bySlug = new Map(catalogue.map((project) => [project.slug, project]));

  return chapters.map((chapter) => ({
    id: chapter.slug,
    year: chapter.year,
    sectorEn: chapter.sectorEn,
    sectorAr: chapter.sectorAr,
    titleEn: chapter.titleEn,
    titleAr: chapter.titleAr,
    bodyEn: chapter.bodyEn,
    bodyAr: chapter.bodyAr,
    projects: chapter.projects.flatMap<StoryboardProject>((slug) => {
      const project = bySlug.get(slug);
      return project
        ? [{ slug: project.slug, nameEn: project.titleEn, nameAr: project.titleAr }]
        : [];
    }),
    stack: chapter.stack,
  }));
}

/** The dashboard first, then the frames the page shipped with. */
export async function loadStoryboard(): Promise<StoryboardModel> {
  try {
    const chapters = await fromDashboard();
    if (chapters?.length) return { chapters, source: "dashboard" };
  } catch {
    // The table is not there yet: fall through to the frames file.
  }
  return { chapters: storyboardFrames, source: "fallback" };
}
