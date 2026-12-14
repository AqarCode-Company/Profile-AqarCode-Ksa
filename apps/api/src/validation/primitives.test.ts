import { describe, expect, test } from "bun:test";

import { oneOf, slugOf, stringList, text, tooLong, wholeNumber, yearLabel } from "./primitives";

describe("text", () => {
  test("trims a string and turns anything else into empty", () => {
    expect(text("  hello  ")).toBe("hello");
    expect(text(undefined)).toBe("");
    expect(text(null)).toBe("");
    expect(text(42)).toBe("");
    expect(text({})).toBe("");
  });
});

describe("oneOf", () => {
  test("accepts a listed value after trimming, and nothing else", () => {
    const statuses = ["NEW", "READ"] as const;
    expect(oneOf(" NEW ", statuses)).toBe("NEW");
    expect(oneOf("ARCHIVED", statuses)).toBeNull();
    expect(oneOf(undefined, statuses)).toBeNull();
    expect(oneOf("new", statuses)).toBeNull();
  });
});

describe("slugOf", () => {
  test("lower-cases, keeps the shape, and enforces the length the caller asks for", () => {
    expect(slugOf("Dahab-Hostel", 60)).toBe("dahab-hostel");
    expect(slugOf("dahab hostel", 60)).toBeNull();
    expect(slugOf("-leading", 60)).toBeNull();
    expect(slugOf("a".repeat(61), 60)).toBeNull();
    expect(slugOf("a".repeat(61), 80)).toBe("a".repeat(61));
  });
});

describe("wholeNumber", () => {
  test("takes numbers and numeric strings, refuses the rest and the absurd", () => {
    expect(wholeNumber(3)).toBe(3);
    expect(wholeNumber("4")).toBe(4);
    expect(wholeNumber(2.9)).toBe(2);
    expect(wholeNumber("abc")).toBeNull();
    expect(wholeNumber(200000)).toBeNull();
    expect(wholeNumber(undefined)).toBeNull();
  });
});

describe("yearLabel", () => {
  test("empty is null, four digits is a label, anything else is wrong", () => {
    expect(yearLabel("")).toBeNull();
    expect(yearLabel("2024")).toBe("2024");
    expect(yearLabel("24")).toBe(false);
    expect(yearLabel("2024-05")).toBe(false);
  });
});

describe("stringList", () => {
  test("accepts arrays, comma lists and JSON arrays, and de-duplicates", () => {
    expect(stringList(["a", " b ", "a"], 5)).toEqual(["a", "b"]);
    expect(stringList("a, b\nc", 5)).toEqual(["a", "b", "c"]);
    expect(stringList('["a","b"]', 5)).toEqual(["a", "b"]);
    expect(stringList(undefined, 5)).toEqual([]);
  });

  test("refuses more than the limit, and a malformed JSON string", () => {
    expect(stringList(["a", "b", "c"], 2)).toBeNull();
    expect(stringList("[not json", 5)).toBeNull();
  });
});

describe("tooLong", () => {
  test("is a length comparison, not a trim", () => {
    expect(tooLong("abc", 3)).toBe(false);
    expect(tooLong("abcd", 3)).toBe(true);
  });
});
