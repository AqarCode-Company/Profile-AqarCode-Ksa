import { describe, expect, test } from "bun:test";

import { ar, en } from "../src/i18n/dictionaries";

/**
 * The Arabic and English dictionaries are both typed as `Dictionary`, so a missing key is a
 * compile error. These checks cover what the type system cannot see: a string that was left
 * empty, a placeholder that exists in one language and not the other, and copy that still
 * carries a marker from drafting.
 */

type Leaves = { path: string; value: string }[];

function leaves(node: unknown, path: string[] = []): Leaves {
  if (typeof node === "string") return [{ path: path.join("."), value: node }];
  if (Array.isArray(node)) {
    return node.flatMap((entry, index) => leaves(entry, [...path, String(index)]));
  }
  if (node && typeof node === "object") {
    return Object.entries(node).flatMap(([key, value]) => leaves(value, [...path, key]));
  }
  return [];
}

const english = leaves(en);
const arabic = leaves(ar);

const placeholders = (value: string) =>
  [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

describe("dictionary parity", () => {
  test("both locales carry the same keys", () => {
    expect(arabic.map((leaf) => leaf.path).sort()).toEqual(english.map((leaf) => leaf.path).sort());
  });

  test("no string is empty or whitespace", () => {
    for (const leaf of [...english, ...arabic]) {
      expect({ path: leaf.path, blank: leaf.value.trim() === "" }).toEqual({
        path: leaf.path,
        blank: false,
      });
    }
  });

  test("no string still carries a drafting marker", () => {
    const markers = /\b(TODO|TBD|lorem ipsum|placeholder|xxx|FIXME)\b/i;
    const offenders = [...english, ...arabic].filter((leaf) => markers.test(leaf.value));
    expect(offenders.map((leaf) => leaf.path)).toEqual([]);
  });

  test("a placeholder in one language exists in the other", () => {
    const byPath = new Map(arabic.map((leaf) => [leaf.path, leaf.value]));
    const mismatched: string[] = [];
    for (const leaf of english) {
      const other = byPath.get(leaf.path);
      if (other === undefined) continue;
      if (placeholders(leaf.value).join(",") !== placeholders(other).join(",")) {
        mismatched.push(leaf.path);
      }
    }
    expect(mismatched).toEqual([]);
  });

  test("the Arabic copy is actually Arabic somewhere", () => {
    // A guard against an Arabic dictionary that is a copy of the English one.
    const arabicLeaves = arabic.filter((leaf) => /[\u0600-\u06FF]/.test(leaf.value));
    expect(arabicLeaves.length).toBeGreaterThan(arabic.length * 0.5);
  });
});
