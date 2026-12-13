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
  readonly key: GroupKey;
  readonly title: string;
  readonly detail: string;
  readonly tools: readonly string[];
};

export type TechStackModel = {
  readonly groups: readonly TechGroupModel[];
  readonly practices: readonly string[];
  /** Where the tools came from, so the page can be trusted without reading the database. */
  readonly source: "dashboard" | "projects" | "fallback";
};

type StackRow = {
  group: string | null;
  nameEn: string | null;
  nameAr: string | null;
  kind: string | null;
  sortOrder: number | null;
};

const clean = (value: string | null | undefined) => (value && value.trim() ? value.trim() : null);

function build(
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
      key,
      title: groupTitle(key, locale),
      detail: groupDetail(key, locale),
      tools: [...new Set(names)],
    });
  }
  return {
    groups,
    practices: practiceNames.length ? [...new Set(practiceNames)] : defaultPractices.map((p) => p[locale]),
    source,
  };
}

/**
 * The dashboard's stack table first, then the real union of the published projects' stacks,
 * then a static set. A missing table is an expected state, not an error.
 */
export async function loadTechStack(
  locale: Locale,
  projects: readonly { readonly stack: readonly string[] }[],
): Promise<TechStackModel> {
  try {
    const rows = await prisma.$queryRaw<StackRow[]>`
      SELECT
        to_jsonb(t) ->> 'group' AS "group",
        to_jsonb(t) ->> 'nameEn' AS "nameEn",
        to_jsonb(t) ->> 'nameAr' AS "nameAr",
        to_jsonb(t) ->> 'kind' AS "kind",
        (to_jsonb(t) ->> 'sortOrder')::int AS "sortOrder"
      FROM "TechStackItem" t
      WHERE COALESCE((to_jsonb(t) ->> 'visible')::boolean, true)
      ORDER BY (to_jsonb(t) ->> 'sortOrder')::int NULLS LAST, (to_jsonb(t) ->> 'nameEn') ASC
    `;

    const tools = rows
      .filter((row) => (row.kind ?? "tool") !== "practice")
      .map((row) => {
        const name = locale === "ar" ? clean(row.nameAr) ?? clean(row.nameEn) : clean(row.nameEn);
        if (!name) return null;
        const key = (row.group ?? "").trim().toLowerCase();
        return {
          name,
          group: (techGroupOrder.includes(key as GroupKey) ? key : groupFor(name)) as GroupKey,
        };
      })
      .filter((tool): tool is { name: string; group: GroupKey } => tool !== null);

    const practiceNames = rows
      .filter((row) => (row.kind ?? "tool") === "practice")
      .map((row) => (locale === "ar" ? clean(row.nameAr) ?? clean(row.nameEn) : clean(row.nameEn)))
      .filter((name): name is string => name !== null);

    if (tools.length) return build(tools, practiceNames, locale, "dashboard");
  } catch {
    // The table is not there yet: fall through to the projects' own stacks.
  }

  const union: { name: string; group: GroupKey }[] = [];
  for (const project of projects) {
    for (const technology of project.stack) {
      const name = clean(technology);
      if (!name) continue;
      union.push({ name, group: groupFor(name) });
    }
  }

  if (union.length) return build(union, [], locale, "projects");
  return build(fallbackTools.map((name) => ({ name, group: groupFor(name) })), [], locale, "fallback");
}
