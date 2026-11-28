import { describe, expect, test } from "bun:test";

import { getDictionary } from "../src/i18n";
import { PAGE_SIZE, projects } from "../src/features/projects/content";
import { projectCategories, projectFilters } from "../src/features/projects/types";

const en = getDictionary("en");
const ar = getDictionary("ar");

describe("project content", () => {
  test("publishes the six demo projects with unique identities", () => {
    expect(projects).toHaveLength(6);
    expect(new Set(projects.map((project) => project.id)).size).toBe(projects.length);
    expect(new Set(projects.map((project) => project.ref)).size).toBe(projects.length);
    expect(new Set(projects.map((project) => project.demoUrl)).size).toBe(projects.length);
    expect(new Set(projects.map((project) => project.image)).size).toBe(projects.length);
  });

  test("uses public demo URLs only", () => {
    for (const project of projects) {
      const url = new URL(project.demoUrl);
      expect(url.protocol).toBe("https:");
      expect(url.hostname.endsWith(".vercel.app")).toBe(true);
      expect(url.username).toBe("");
      expect(url.search).toBe("");
      expect(url.hash).toBe("");
    }
  });

  test("serves optimized WebP screenshots from the public images directory", () => {
    for (const project of projects) {
      expect(project.image.startsWith("/images/")).toBe(true);
      expect(project.image).toMatch(/\.webp$/);
      expect(project.image).not.toContain(" ");
    }
  });

  test("keeps every filter category populated and meaningful", () => {
    expect(projectFilters[0]).toBe("all");
    expect(projectFilters.slice(1)).toEqual([...projectCategories]);

    for (const category of projectCategories) {
      expect(projects.some((project) => project.category === category)).toBe(true);
    }
  });

  test("provides translated titles and summaries for every project in both locales", () => {
    for (const project of projects) {
      for (const copy of [en, ar]) {
        const item = copy.projects.items[project.id];
        expect(item.title.length).toBeGreaterThan(2);
        expect(item.summary.length).toBeGreaterThan(20);
      }
      expect(project.stack.every((technology) => technology.length > 0)).toBe(true);
    }
  });

  test("paginates the full set without dropping projects", () => {
    expect(PAGE_SIZE).toBeGreaterThan(0);
    expect(PAGE_SIZE).toBeLessThan(projects.length);
    expect(Math.ceil(projects.length / PAGE_SIZE)).toBe(2);
  });
});
