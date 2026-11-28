import { describe, expect, test } from "bun:test";

import { describeError, describeErrorBriefly } from "../src/lib/error-formatting";

describe("describeError", () => {
  test("captures the stack, cause chain, and status metadata", () => {
    const root = Object.assign(new Error("database refused"), { status: 503 });
    const wrapper = new Error("request failed", { cause: root });

    const description = describeError(wrapper);

    expect(description).toContain("Error: request failed");
    expect(description).toContain("caused by: Error: database refused");
    expect(description).toContain("(status 503)");
  });

  test("handles non-Error values and caps cause depth", () => {
    expect(describeError("plain failure")).toBe("plain failure");

    let chain: Error = new Error("0");
    for (let depth = 1; depth < 9; depth++) {
      chain = new Error(String(depth), { cause: chain });
    }
    const description = describeError(chain);

    expect(description).not.toContain("caused by: Error: 3");
    expect(description.length).toBeLessThanOrEqual(8_000);
  });
});

describe("describeErrorBriefly", () => {
  test("formats errors, responses, strings, and cyclic objects safely", () => {
    const cyclic: { self?: unknown } = {};
    cyclic.self = cyclic;

    expect(describeErrorBriefly(new Error("boom"))).toBe("Error: boom");
    expect(describeErrorBriefly(new Response(null, { status: 502 }))).toBe("Response 502");
    expect(describeErrorBriefly("oops")).toBe("oops");
    expect(describeErrorBriefly(cyclic)).toBe("[object Object]");
  });
});
