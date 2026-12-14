import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The error contract document is the client-facing promise. This test reads the code unions
 * straight from source and fails if any code is missing from the document, so adding a code
 * without documenting it breaks the build rather than the dashboard.
 */
const root = join(import.meta.dir, "..", "..", "..", "..");
const doc = readFileSync(join(root, "docs/api/ERROR-CONTRACT.md"), "utf8");

const sources = [
  { file: "packages/contracts/src/admin.ts", type: "AdminProjectErrorCode" },
  { file: "packages/contracts/src/storyboard.ts", type: "StoryChapterErrorCode" },
  { file: "packages/contracts/src/tech.ts", type: "TechErrorCode" },
  { file: "packages/contracts/src/contact.ts", type: "ContactErrorCode" },
  { file: "apps/api/src/admin/admin-input.ts", type: "UserErrorCode" },
];

function codesOf(file: string, type: string): string[] {
  const source = readFileSync(join(root, file), "utf8");
  const start = source.indexOf(`type ${type} =`);
  if (start === -1) throw new Error(`${type} not found in ${file}`);
  const declaration = source.slice(start, source.indexOf(";", start));
  return [...declaration.matchAll(/"([a-z_]+)"/g)].map((match) => match[1] as string);
}

describe("error contract document", () => {
  for (const { file, type } of sources) {
    test(`${type} codes are all documented`, () => {
      const codes = codesOf(file, type);
      expect(codes.length).toBeGreaterThan(0);
      const missing = codes.filter((code) => !doc.includes(`\`${code}\``));
      expect({ type, missing }).toEqual({ type, missing: [] });
    });
  }

  test("the envelope and the shared codes are documented", () => {
    for (const code of [
      "not_found",
      "not_signed_in",
      "forbidden",
      "internal_error",
      "request_failed",
    ]) {
      expect(doc).toContain(`\`${code}\``);
    }
    expect(doc).toContain('"ok": false');
  });
});
