import { describe, expect, test } from "bun:test";

import type { NextFunction, Request, Response } from "express";

import {
  currentRequestContext,
  requestContextMiddleware,
  runWithRequestContext,
} from "./request-context";

describe("request context", () => {
  test("is absent outside a request", () => {
    expect(currentRequestContext()).toBeNull();
  });

  test("reaches code that awaits inside it, and is gone afterwards", async () => {
    const seen = await runWithRequestContext({ ip: "203.0.113.7", userAgent: "test" }, async () => {
      await Promise.resolve();
      return currentRequestContext();
    });

    expect(seen).toEqual({ ip: "203.0.113.7", userAgent: "test" });
    expect(currentRequestContext()).toBeNull();
  });

  test("nested work keeps its own context", async () => {
    await runWithRequestContext({ ip: "outer", userAgent: null }, async () => {
      await runWithRequestContext({ ip: "inner", userAgent: null }, async () => {
        expect(currentRequestContext()?.ip).toBe("inner");
      });
      expect(currentRequestContext()?.ip).toBe("outer");
    });
  });

  test("the middleware opens the context for the request it hands on", () => {
    const request = {
      ip: "198.51.100.4",
      header: (name: string) => (name === "user-agent" ? "bun-test" : undefined),
    };
    let inside: unknown = null;
    const next: NextFunction = () => {
      inside = currentRequestContext();
    };

    requestContextMiddleware(request as unknown as Request, {} as Response, next);

    expect(inside).toEqual({ ip: "198.51.100.4", userAgent: "bun-test" });
    expect(currentRequestContext()).toBeNull();
  });
});
