import { describe, expect, test } from "bun:test";

import { selectProjects } from "../src/features/projects/selection";
import type { Project, ProjectCategory } from "../src/features/projects/types";

function fixture(title: string, category: ProjectCategory): Project {
  return {
    title,
    category,
    image: `${title}.png`,
    ref: title,
    summary: title,
    stack: [],
    demoUrl: `https://${title.toLowerCase()}.vercel.app`,
  };
}

const fixtures: readonly Project[] = [
  fixture("A", "Hospitality & Travel"),
  fixture("B", "Marketplaces"),
  fixture("C", "Hospitality & Travel"),
  fixture("D", "Service Platforms"),
  fixture("E", "Hospitality & Travel"),
];

describe("selectProjects", () => {
  test("paginates the unfiltered list", () => {
    const first = selectProjects(fixtures, "All", 1, 2);
    const second = selectProjects(fixtures, "All", 2, 2);

    expect(first.pageCount).toBe(3);
    expect(first.visible.map((project) => project.title)).toEqual(["A", "B"]);
    expect(second.visible.map((project) => project.title)).toEqual(["C", "D"]);
  });

  test("filters by category before paginating", () => {
    const result = selectProjects(fixtures, "Hospitality & Travel", 1, 2);

    expect(result.filtered.map((project) => project.title)).toEqual(["A", "C", "E"]);
    expect(result.pageCount).toBe(2);
    expect(result.visible.map((project) => project.title)).toEqual(["A", "C"]);
  });

  test("clamps out-of-range pages and keeps an empty result renderable", () => {
    expect(selectProjects(fixtures, "All", 99, 2).current).toBe(3);
    expect(selectProjects(fixtures, "All", -4, 2).current).toBe(1);

    const empty = selectProjects([], "Service Platforms", 7, 2);
    expect(empty.pageCount).toBe(1);
    expect(empty.current).toBe(1);
    expect(empty.visible).toEqual([]);
  });
});
