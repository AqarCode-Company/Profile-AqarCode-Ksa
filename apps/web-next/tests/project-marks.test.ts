import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { markSrc, projectMarks } from "../src/features/projects/marks";
import { responsiveCovers } from "../src/features/projects/covers";

const slugs = [...responsiveCovers].map((file) =>
  file.replace("/images/", "").replace(".webp", ""),
);
const publicDir = join(import.meta.dir, "..", "public");

describe("project logo marks", () => {
  test("every project slug in the catalogue is either a marked project or a wordmark", () => {
    for (const slug of slugs) {
      const kind = projectMarks[slug];
      expect(kind === undefined || kind === "lockup" || kind === "mark").toBe(true);
    }
    expect(Object.keys(projectMarks).length).toBeGreaterThan(0);
  });

  test("every mark ships a file, and no mark points at a missing file", () => {
    for (const slug of Object.keys(projectMarks)) {
      const src = markSrc(slug);
      expect(src).toBe(`/images/project-logos/${slug}.png`);
      expect(existsSync(join(publicDir, src!))).toBe(true);
    }
  });

  test("projects with no logo on their site have no file either", () => {
    for (const slug of slugs.filter((s) => !(s in projectMarks))) {
      expect(markSrc(slug)).toBeNull();
      expect(existsSync(join(publicDir, "images", "project-logos", `${slug}.png`))).toBe(false);
    }
  });
});
