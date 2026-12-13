import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { seedCopy as ar } from "../../api/prisma/seed-copy-ar";
import { seedCopy as en } from "../../api/prisma/seed-copy-en";
import { projects } from "../../api/prisma/seed-projects";
import { responsiveCovers } from "../src/features/projects/covers";

const images = join(import.meta.dir, "..", "public", "images");
const coverFile = (coverImage: string) => join(images, coverImage.replace("/images/", ""));

describe("project catalogue", () => {
  test("gives every project one row and one slug", () => {
    const slugs = projects.map((project) => project.id);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  test("writes copy in both languages for every project", () => {
    for (const project of projects) {
      expect(en[project.id]?.title.length).toBeGreaterThan(0);
      expect(ar[project.id]?.title.length).toBeGreaterThan(0);
      expect(en[project.id]?.summary.length).toBeGreaterThan(40);
      expect(ar[project.id]?.summary.length).toBeGreaterThan(40);
    }
  });

  test("links every card to a live deployment, never to a repository", () => {
    for (const project of projects) {
      const url = new URL(project.demoUrl);
      expect(["http:", "https:"]).toContain(url.protocol);
      expect(url.hostname).not.toMatch(/^(www\.)?github\.com$/);
      expect(url.hostname).toContain(".");
    }
  });

  test("ships the cover file for every project, with its 700-wide sibling", () => {
    for (const project of projects) {
      expect(existsSync(coverFile(project.image))).toBe(true);
      expect(responsiveCovers.has(project.image)).toBe(true);
      expect(existsSync(coverFile(project.image).replace(".webp", "-700.webp"))).toBe(true);
    }
  });

  test("keeps the home page to three featured projects", () => {
    const featured = projects.slice(0, 3).map((project) => project.id);
    expect(featured).toEqual(["duset-hotels", "stayro", "dahab-hostel"]);
  });

  test("gives every project a real stack", () => {
    for (const project of projects) expect(project.stack.length).toBeGreaterThan(0);
  });
});
