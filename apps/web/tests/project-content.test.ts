import { describe, expect, test } from "bun:test";

import { PAGE_SIZE, projects } from "../src/features/projects/content";
import { projectCategories, projectFilters } from "../src/features/projects/types";

describe("project content", () => {
  test("publishes the six demo projects with unique identities", () => {
    expect(projects).toHaveLength(6);
    expect(new Set(projects.map((project) => project.title)).size).toBe(projects.length);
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

  test("serves screenshots from the public images directory", () => {
    for (const project of projects) {
      expect(project.image.startsWith("/images/")).toBe(true);
      expect(project.image).toMatch(/\.(png|jpg|webp)$/);
      expect(project.image).not.toContain(" ");
    }
  });

  test("keeps every filter category populated and meaningful", () => {
    expect(projectFilters[0]).toBe("All");
    expect(projectFilters.slice(1)).toEqual([...projectCategories]);

    for (const category of projectCategories) {
      expect(projects.some((project) => project.category === category)).toBe(true);
    }

    for (const project of projects) {
      expect(project.summary.length).toBeGreaterThan(20);
      expect(project.stack.every((technology) => technology.length > 0)).toBe(true);
    }
  });

  test("paginates the full set without dropping projects", () => {
    expect(PAGE_SIZE).toBeGreaterThan(0);
    expect(PAGE_SIZE).toBeLessThan(projects.length);
    expect(Math.ceil(projects.length / PAGE_SIZE)).toBe(2);
  });
});
