import { describe, expect, test } from "bun:test";

import { selectProjects } from "../src/features/projects/selection";
import {
  projectIds,
  type Project,
  type ProjectCategory,
  type ProjectId,
} from "../src/features/projects/types";

function fixture(id: ProjectId, category: ProjectCategory): Project {
  return {
    id,
    category,
    image: `${id}.webp`,
    ref: id,
    stack: [],
    demoUrl: `https://${id}.vercel.app`,
  };
}

const [
  stayro = "stayro",
  vingo = "vingo-roll",
  dahab = "dahab-hostel",
  cetris = "new-cetris",
  almarsa = "almarsa-yacht",
] = projectIds;

const fixtures: readonly Project[] = [
  fixture(stayro, "hospitality"),
  fixture(vingo, "marketplaces"),
  fixture(dahab, "hospitality"),
  fixture(cetris, "services"),
  fixture(almarsa, "hospitality"),
];

describe("selectProjects", () => {
  test("paginates the unfiltered list", () => {
    const first = selectProjects(fixtures, "all", 1, 2);
    const second = selectProjects(fixtures, "all", 2, 2);

    expect(first.pageCount).toBe(3);
    expect(first.visible.map((project) => project.id)).toEqual([stayro, vingo]);
    expect(second.visible.map((project) => project.id)).toEqual([dahab, cetris]);
  });

  test("filters by category before paginating", () => {
    const result = selectProjects(fixtures, "hospitality", 1, 2);

    expect(result.filtered.map((project) => project.id)).toEqual([stayro, dahab, almarsa]);
    expect(result.pageCount).toBe(2);
    expect(result.visible.map((project) => project.id)).toEqual([stayro, dahab]);
  });

  test("clamps out-of-range pages and keeps an empty result renderable", () => {
    expect(selectProjects(fixtures, "all", 99, 2).current).toBe(3);
    expect(selectProjects(fixtures, "all", -4, 2).current).toBe(1);

    const empty = selectProjects([], "services", 7, 2);
    expect(empty.pageCount).toBe(1);
    expect(empty.current).toBe(1);
    expect(empty.visible).toEqual([]);
  });
});
