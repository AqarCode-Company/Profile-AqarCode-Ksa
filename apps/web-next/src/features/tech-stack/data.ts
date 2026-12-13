import type { Locale } from "@/i18n/locales";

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

export type TechGroupModel = {
  readonly title: string;
  readonly detail: string;
  readonly tools: readonly string[];
};

export type PracticeModel = {
  readonly name: string;
  /** A string the dashboard types; the section maps it to a mark and falls back cleanly. */
  readonly iconKey: string | null;
};

export type TechStackModel = {
  readonly groups: readonly TechGroupModel[];
  readonly practices: readonly PracticeModel[];
  /** Where the section's content came from, so it can be trusted without reading the database. */
  readonly source: "dashboard" | "projects" | "fallback";
};

const clean = (value: string | null | undefined) => (value && value.trim() ? value.trim() : null);

function fromTaxonomy(
  tools: readonly { name: string; group: GroupKey }[],
  practiceNames: readonly string[],
  locale: Locale,
  source: TechStackModel["source"],
): TechStackModel {
  const groups: TechGroupModel[] = [];
  for (const key of techGroupOrder) {
    const names = tools.filter((tool) => tool.group === key).map((tool) => tool.name);
    if (!names.length) continue;
    groups.push({
      title: groupTitle(key, locale),
      detail: groupDetail(key, locale),
      tools: [...new Set(names)],
    });
  }
  return {
    groups,
    practices: practiceNames.length
      ? practiceNames.map((name) => ({ name, iconKey: null }))
      : defaultPractices.map((practice) => ({ name: practice[locale], iconKey: null })),
    source,
  };
}

/**
 * The dashboard's two tables: TechGroup is the left panel, TechItem fills the tag wall
 * (isOther false) and the practice marks (isOther true), both in sortOrder.
 * A missing table is an expected state, not an error.
 */
async function fromDashboard(locale: Locale): Promise<TechStackModel | null> {
  // Typed reads, not raw SQL: the client qualifies the schema, while a raw query depends
  // on the connection's search_path, which a pooled Postgres does not always honour.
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
    select: { groupId: true, name: true, iconKey: true, isOther: true },
    orderBy: { sortOrder: "asc" },
  });

  const model: TechGroupModel[] = groups.map((group) => {
    const own = items.filter((item) => item.groupId === group.id && !item.isOther);
    return {
      title:
        (locale === "ar" ? (clean(group.titleAr) ?? clean(group.titleEn)) : clean(group.titleEn)) ??
        "",
      detail:
        (locale === "ar"
          ? (clean(group.descriptionAr) ?? clean(group.descriptionEn))
          : clean(group.descriptionEn)) ?? "",
      tools: own.map((item) => clean(item.name)).filter((name): name is string => name !== null),
    };
  });

  const practices: PracticeModel[] = items
    .filter((item) => item.isOther)
    .map((item) => ({ name: clean(item.name), iconKey: clean(item.iconKey) }))
    .filter((practice): practice is PracticeModel => practice.name !== null);

  return {
    groups: model.filter((group) => group.title),
    practices,
    source: "dashboard",
  };
}

/**
 * The dashboard's tables first, then the real union of the published projects' stacks,
 * then a static set. The fallbacks are what make the section safe before the migration.
 */
export async function loadTechStack(
  locale: Locale,
  projects: readonly { readonly stack: readonly string[] }[],
): Promise<TechStackModel> {
  try {
    const fromTables = await fromDashboard(locale);
    if (fromTables && fromTables.groups.some((group) => group.tools.length)) return fromTables;
    if (fromTables && fromTables.practices.length) return fromTables;
  } catch {
    // Tables are not there yet: fall through to the projects' own stacks.
  }

  const union: { name: string; group: GroupKey }[] = [];
  for (const project of projects) {
    for (const technology of project.stack) {
      const name = clean(technology);
      if (!name) continue;
      union.push({ name, group: groupFor(name) });
    }
  }

  if (union.length) return fromTaxonomy(union, [], locale, "projects");
  return fromTaxonomy(
    fallbackTools.map((name) => ({ name, group: groupFor(name) })),
    [],
    locale,
    "fallback",
  );
}
