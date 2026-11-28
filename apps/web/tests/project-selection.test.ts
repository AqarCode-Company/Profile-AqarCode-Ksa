import { describe, expect, test } from "bun:test";

import { selectProjects } from "../src/features/projects/selection";
import type { Project } from "../src/features/projects/types";

const fixtures: readonly Project[] = [
  {
    title: "A",
    category: "Listings & Search",
    image: "a.jpg",
    ref: "01",
    summary: "a",
    specs: [],
    stack: [],
  },
  {
    title: "B",
    category: "Brokerage Operations",
    image: "b.jpg",
    ref: "02",
    summary: "b",
    specs: [],
    stack: [],
  },
  {
    title: "C",
    category: "Listings & Search",
    image: "c.jpg",
    ref: "03",
    summary: "c",
    specs: [],
    stack: [],
  },
  {
    title: "D",
    category: "Buyer Experience",
    image: "d.jpg",
    ref: "04",
    summary: "d",
    specs: [],
    stack: [],
  },
  {
    title: "E",
    category: "Listings & Search",
    image: "e.jpg",
    ref: "05",
    summary: "e",
    specs: [],
    stack: [],
  },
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
    const result = selectProjects(fixtures, "Listings & Search", 1, 2);

    expect(result.filtered.map((project) => project.title)).toEqual(["A", "C", "E"]);
    expect(result.pageCount).toBe(2);
    expect(result.visible.map((project) => project.title)).toEqual(["A", "C"]);
  });

  test("clamps out-of-range pages and keeps an empty result renderable", () => {
    expect(selectProjects(fixtures, "All", 99, 2).current).toBe(3);
    expect(selectProjects(fixtures, "All", -4, 2).current).toBe(1);

    const empty = selectProjects([], "Buyer Experience", 7, 2);
    expect(empty.pageCount).toBe(1);
    expect(empty.current).toBe(1);
    expect(empty.visible).toEqual([]);
  });
});
