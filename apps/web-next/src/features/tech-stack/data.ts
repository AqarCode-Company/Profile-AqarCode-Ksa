import type { Locale } from "@/i18n/locales";

import { cleanText, contentSource, fetchContentJson } from "@/lib/content-source";
import { prisma } from "@/lib/prisma";

import {
  fallbackTools,
  groupDetail,
  groupFor,
  groupTitle,
  practices as defaultPractices,
  techGroupOrder,
  type GroupKey,
} from "./taxonomy";

export type PracticeModel = {
  readonly name: string;
  /** A string the dashboard types; the section maps it to a mark and falls back cleanly. */
  readonly iconKey: string | null;
};

export type TechGroupModel = {
  readonly id: string;
  readonly title: string;
  readonly detail: string;
  readonly tools: readonly string[];
  readonly practices: readonly PracticeModel[];
};

export type TechStackModel = {
  /** Groups in the dashboard's order; the section shows one at a time. */
  readonly groups: readonly TechGroupModel[];
  /** Where the section's content came from, so it can be trusted without reading the database. */
  readonly source: "dashboard" | "projects" | "fallback";
};

const clean = (value: string | null | undefined) => (value && value.trim() ? value.trim() : null);

function fromTaxonomy(
  tools: readonly { name: string; group: GroupKey }[],
  locale: Locale,
  source: TechStackModel["source"],
): TechStackModel {
  const groups: TechGroupModel[] = [];
  for (const key of techGroupOrder) {
    const names = tools.filter((tool) => tool.group === key).map((tool) => tool.name);
    const marks = defaultPractices.filter((practice) => practice.group === key);
    if (!names.length && !marks.length) continue;
    groups.push({
      id: key,
      title: groupTitle(key, locale),
      detail: groupDetail(key, locale),
      tools: [...new Set(names)],
      practices: marks.map((practice) => ({ name: practice[locale], iconKey: null })),
    });
  }
  return { groups, source };
}

type ItemRow = {
  groupId: string;
  name: string | null;
  nameAr: string | null;
  iconKey: string | null;
  isOther: boolean | null;
};

/**
 * The dashboard's two tables: TechGroup is the selector, TechItem fills the panel for
 * whichever group is open, split into the tag wall (isOther false) and the practice marks
 * (isOther true), both in sortOrder. A missing table is an expected state, not an error.
 */
async function fromDashboard(locale: Locale): Promise<TechStackModel | null> {
  // Typed reads, not raw SQL: the client qualifies the schema, while a raw query depends on
  // the connection's search_path, which a pooled Postgres does not always honour (it then
  // fails with 42P01 and the section silently falls back to the projects' own stacks).
  const groups = await prisma.techGroup.findMany({
    select: {
      id: true,
      titleEn: true,
      titleAr: true,
      descriptionEn: true,
      descriptionAr: true,
    },
    orderBy: { sortOrder: "asc" },
  });
  if (!groups.length) return null;

  const items = await prisma.techItem.findMany({
    select: { groupId: true, name: true, nameAr: true, iconKey: true, isOther: true },
    orderBy: { sortOrder: "asc" },
  });

  const model: TechGroupModel[] = groups
    .map((group) => {
      const own = items.filter((item) => item.groupId === group.id);
      const names = (list: readonly ItemRow[]) =>
        list.map((item) => clean(item.name)).filter((name): name is string => name !== null);
      return {
        id: group.id,
        title:
          (locale === "ar"
            ? (clean(group.titleAr) ?? clean(group.titleEn))
            : clean(group.titleEn)) ?? "",
        detail:
          (locale === "ar"
            ? (clean(group.descriptionAr) ?? clean(group.descriptionEn))
            : clean(group.descriptionEn)) ?? "",
        tools: names(own.filter((item) => !item.isOther)),
        practices: own
          .filter((item) => item.isOther)
          .map((item) => ({
            name: locale === "ar" ? (clean(item.nameAr) ?? clean(item.name)) : clean(item.name),
            iconKey: clean(item.iconKey),
          }))
          .filter((practice): practice is PracticeModel => practice.name !== null),
      };
    })
    .filter((group) => group.title);

  if (!model.length) return null;
  return { groups: model, source: "dashboard" };
}

/** One group as `GET /tech-stack` returns it: already resolved to a single locale. */
type ApiTechGroup = {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly items: readonly {
    readonly id: string;
    readonly name: string;
    readonly iconKey: string | null;
    readonly isOther: boolean;
  }[];
};

/**
 * The API's groups, in the shape the section renders. It applies the same rules the direct
 * read applies: blank titles and blank names are dropped rather than rendered, and a group
 * with no title is skipped.
 */
export function techStackFromApi(body: { groups: readonly ApiTechGroup[] }): TechStackModel | null {
  const groups: TechGroupModel[] = body.groups
    .map((group) => ({
      id: group.id,
      title: cleanText(group.title) ?? "",
      detail: cleanText(group.description) ?? "",
      tools: group.items
        .filter((item) => !item.isOther)
        .map((item) => cleanText(item.name))
        .filter((name): name is string => name !== null),
      practices: group.items
        .filter((item) => item.isOther)
        .map((item) => ({ name: cleanText(item.name) ?? "", iconKey: cleanText(item.iconKey) }))
        .filter((practice) => practice.name.length > 0),
    }))
    .filter((group) => group.title.length > 0);

  return groups.length ? { groups, source: "dashboard" } : null;
}

/** The same read through `apps/api`, when `PUBLIC_DATA_SOURCE=api`. */
async function fromApi(locale: Locale): Promise<TechStackModel | null> {
  const body = await fetchContentJson<{ groups: readonly ApiTechGroup[] }>(
    `/tech-stack?locale=${locale}`,
  );
  return techStackFromApi(body);
}

/**
 * The dashboard's tables first, then the real union of the published projects' stacks.
 * The fallback is what makes the section safe before the migration lands.
 */
export async function loadTechStack(
  locale: Locale,
  projects: readonly { readonly stack: readonly string[] }[],
): Promise<TechStackModel> {
  try {
    const fromTables =
      contentSource() === "api" ? await fromApi(locale) : await fromDashboard(locale);
    if (fromTables) return fromTables;
  } catch {
    // Tables are not there yet, or the API is not answering: fall through to the projects'
    // own stacks, which is what the section shows before the migration lands.
  }

  const union: { name: string; group: GroupKey }[] = [];
  for (const project of projects) {
    for (const technology of project.stack) {
      const name = clean(technology);
      if (!name) continue;
      union.push({ name, group: groupFor(name) });
    }
  }

  if (union.length) return fromTaxonomy(union, locale, "projects");
  return fromTaxonomy(
    fallbackTools.map((name) => ({ name, group: groupFor(name) })),
    locale,
    "fallback",
  );
}
