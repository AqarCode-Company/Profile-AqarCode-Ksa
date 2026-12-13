import { describe, expect, test } from "bun:test";

import { PERMISSIONS, can } from "./permissions";

describe("permissions", () => {
  test("an owner may do everything defined", () => {
    for (const permission of Object.keys(PERMISSIONS) as (keyof typeof PERMISSIONS)[]) {
      expect(can("OWNER", permission)).toBe(true);
    }
  });

  test("an editor may edit but never delete or manage admins", () => {
    expect(can("EDITOR", "project:update")).toBe(true);
    expect(can("EDITOR", "message:update")).toBe(true);
    expect(can("EDITOR", "project:delete")).toBe(false);
    expect(can("EDITOR", "admin:manage")).toBe(false);
  });
});
