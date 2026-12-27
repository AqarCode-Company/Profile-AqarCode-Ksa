import { cleanText, contentSource, fetchContentJson } from "@/lib/content-source";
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

/** One chapter as `GET /story-chapters` returns it: one locale, projects already resolved. */
type ApiChapter = {
  readonly id: string;
  readonly slug: string;
  readonly year: string | null;
  readonly sector: string;
  readonly title: string;
  readonly body: string;
  readonly projects: readonly {
    readonly slug: string;
    readonly nameEn: string;
    readonly nameAr: string;
  }[];
  readonly stack: readonly string[];
};

/**
 * The API answers one locale per call, and a frame carries both, so this reads English and
 * Arabic and pairs them by slug. The API orders chapters oldest first (sortOrder ascending);
 * the page wants the newest first, so the list is reversed. A chapter missing from the Arabic
 * answer keeps its English words rather than rendering blank.
 */
export function storyboardFromApi(
  english: readonly ApiChapter[],
  arabic: readonly ApiChapter[],
): StoryboardFrame[] | null {
  if (!english.length) return null;
  const bySlug = new Map(arabic.map((chapter) => [chapter.slug, chapter]));

  return [...english].reverse().map((chapter) => {
    const translated = bySlug.get(chapter.slug);
    return {
      id: chapter.slug,
      year: chapter.year,
      sectorEn: chapter.sector,
      sectorAr: cleanText(translated?.sector) ?? chapter.sector,
      titleEn: chapter.title,
      titleAr: cleanText(translated?.title) ?? chapter.title,
      bodyEn: chapter.body,
      bodyAr: cleanText(translated?.body) ?? chapter.body,
      projects: chapter.projects.map((project) => ({
        slug: project.slug,
        nameEn: project.nameEn,
        nameAr: project.nameAr,
      })),
      stack: [...chapter.stack],
    };
  });
}

/** The same read through `apps/api`, when `PUBLIC_DATA_SOURCE=api`. */
async function fromApi(): Promise<StoryboardFrame[] | null> {
  const [english, arabic] = await Promise.all([
    fetchContentJson<{ chapters: readonly ApiChapter[] }>("/story-chapters?locale=en"),
    fetchContentJson<{ chapters: readonly ApiChapter[] }>("/story-chapters?locale=ar"),
  ]);
  return storyboardFromApi(english.chapters, arabic.chapters);
}

/** The dashboard first, then the frames the page shipped with. */
export async function loadStoryboard(): Promise<StoryboardModel> {
  try {
    const chapters = contentSource() === "api" ? await fromApi() : await fromDashboard();
    if (chapters?.length) return { chapters, source: "dashboard" };
  } catch {
    // The table is not there yet, or the API is not answering: fall through to the frames file.
  }
  return { chapters: storyboardFrames, source: "fallback" };
}
