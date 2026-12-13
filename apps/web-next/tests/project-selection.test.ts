import { describe, expect, test } from "bun:test";

import { projectPath, projectsPath } from "../src/features/projects/paths";
import {
  LIST_PAGE_SIZE,
  parseProjectFilter,
  parseProjectPage,
  selectProjects,
  selectShowcase,
} from "../src/features/projects/selection";
import { projectCategories, projectFilters, type Project } from "../src/features/projects/types";

const project = (slug: string, category: Project["category"], featured = false): Project => ({
  slug,
  category,
  featured,
  ref: "CASE–01",
  title: slug,
  summary: "",
  stack: [],
  coverImage: "/cover.webp",
  demoUrl: null,
});
const rows = [
  project("one", "hotels"),
  project("two", "hotels"),
  project("three", "hotels", true),
  project("four", "hotels", true),
  project("five", "travel"),
] as const;

describe("project showcase", () => {
  test("has five category choices with no All option", () => {
    expect(projectCategories).toEqual([
      "hotels",
      "travel",
      "real-estate",
      "services",
      "accessories",
    ]);
    expect(projectFilters).toEqual(["all", ...projectCategories]);
  });
  test("caps a category at three and shows featured first without disturbing ties", () => {
    expect(selectShowcase(rows, "hotels").map((row) => row.slug)).toEqual(["three", "four", "one"]);
    expect(selectShowcase(rows, "travel").map((row) => row.slug)).toEqual(["five"]);
    expect(selectShowcase(rows, "real-estate")).toEqual([]);
  });
});

describe("project archive", () => {
  test("pages nine at a time and keeps the short last page", () => {
    const sixteen = Array.from({ length: 16 }, (_, i) => project(`p${i}`, "hotels"));
    const first = selectProjects(sixteen, "all", 1);
    const second = selectProjects(sixteen, "all", 2);
    expect(first.pageCount).toBe(2);
    expect(first.visible).toHaveLength(LIST_PAGE_SIZE);
    expect(second.visible).toHaveLength(7);
    expect([...first.visible, ...second.visible]).toEqual(sixteen);
  });
  test("all projects can be reached through pagination", () => {
    const first = selectProjects(rows, "all", 1);
    expect(first.pageCount).toBe(1);
    expect(first.visible).toEqual([...rows]);
  });
  test("filters and bounds requested pages, including empty categories", () => {
    expect(selectProjects(rows, "travel", 100)).toEqual({
      current: 1,
      pageCount: 1,
      visible: [rows[4]],
    });
    expect(selectProjects(rows, "real-estate", 3)).toEqual({
      current: 1,
      pageCount: 1,
      visible: [],
    });
  });
  test("parses stable query links and ignores invalid input", () => {
    expect(parseProjectFilter("travel")).toBe("travel");
    expect(parseProjectFilter(["travel", "hotels"])).toBe("all");
    expect(parseProjectFilter("hospitality")).toBe("all");
    expect(parseProjectPage("2")).toBe(2);
    expect(parseProjectPage("1.5")).toBe(1);
    expect(parseProjectPage("99999999999999999999")).toBe(1);
    expect(projectsPath("travel", 2)).toBe("/projects?category=travel&page=2");
    expect(projectPath("a project")).toBe("/projects/a%20project");
  });
});
