import { describe, expect, test } from "bun:test";

import { techStackFromApi } from "../src/features/tech-stack/data";

const payload = {
  groups: [
    {
      id: "frontend",
      title: "Frontend & interfaces",
      description: "Screens that stay quick on a phone.",
      items: [
        { id: "1", name: "Next.js", iconKey: "next", isOther: false },
        { id: "2", name: "React", iconKey: null, isOther: false },
        { id: "3", name: "Keyboard first", iconKey: "a11y", isOther: true },
      ],
    },
    {
      id: "backend",
      title: "  ",
      description: "Dropped with the group.",
      items: [{ id: "4", name: "NestJS", iconKey: null, isOther: false }],
    },
  ],
};

describe("the tech stack read through the API", () => {
  test("keeps the order and splits tools from practices", () => {
    const model = techStackFromApi(payload);
    expect(model?.source).toBe("dashboard");
    expect(model?.groups).toHaveLength(1);
    expect(model?.groups[0]?.tools).toEqual(["Next.js", "React"]);
    expect(model?.groups[0]?.practices).toEqual([{ name: "Keyboard first", iconKey: "a11y" }]);
  });

  test("drops a group with no title rather than rendering a blank heading", () => {
    expect(techStackFromApi(payload)?.groups.map((group) => group.id)).toEqual(["frontend"]);
  });

  test("answers null when there is nothing to render, so the caller falls back", () => {
    expect(techStackFromApi({ groups: [] })).toBeNull();
    expect(techStackFromApi({ groups: [{ ...payload.groups[0]!, title: "" }] })).toBeNull();
  });
});
