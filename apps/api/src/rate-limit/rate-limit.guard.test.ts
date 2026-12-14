import { describe, expect, test } from "bun:test";

import type { ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";

import { RateLimit, RateLimitGuard } from "./rate-limit.guard";
import { RateLimitService, RateLimitedException } from "./rate-limit.service";

class FakeController {
  @RateLimit({ limit: 2, windowMs: 60_000 })
  limited(): void {}

  unlimited(): void {}
}

class OtherController {
  @RateLimit({ limit: 2, windowMs: 60_000 })
  limited(): void {}
}

function contextFor(
  handler: () => void,
  controller: new () => unknown,
  ip: string,
): { context: ExecutionContext; headers: Record<string, string> } {
  const headers: Record<string, string> = {};
  const context = {
    getHandler: () => handler,
    getClass: () => controller,
    switchToHttp: () => ({
      getRequest: () => ({ ip }),
      getResponse: () => ({
        setHeader: (name: string, value: string) => {
          headers[name] = value;
        },
      }),
    }),
  } as unknown as ExecutionContext;
  return { context, headers };
}

function guard(): RateLimitGuard {
  return new RateLimitGuard(new Reflector(), new RateLimitService());
}

describe("rate limit guard", () => {
  test("a route without @RateLimit is never counted", () => {
    const { context } = contextFor(FakeController.prototype.unlimited, FakeController, "ip-1");

    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect(guard().canActivate(context)).toBe(true);
    }
  });

  test("a limited route refuses the request past the limit and says when to retry", () => {
    const rateLimit = guard();
    const { context, headers } = contextFor(
      FakeController.prototype.limited,
      FakeController,
      "ip-1",
    );

    expect(rateLimit.canActivate(context)).toBe(true);
    expect(rateLimit.canActivate(context)).toBe(true);

    let thrown: unknown;
    try {
      rateLimit.canActivate(context);
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(RateLimitedException);
    expect((thrown as RateLimitedException).getStatus()).toBe(429);
    expect((thrown as RateLimitedException).getResponse()).toEqual({
      ok: false,
      error: "rate_limited",
    });
    expect(headers["retry-after"]).toBe("60");
  });

  test("one client exhausting a route does not count against another client", () => {
    const rateLimit = guard();
    const first = contextFor(FakeController.prototype.limited, FakeController, "ip-1");
    const second = contextFor(FakeController.prototype.limited, FakeController, "ip-2");

    rateLimit.canActivate(first.context);
    rateLimit.canActivate(first.context);
    expect(() => rateLimit.canActivate(first.context)).toThrow();

    expect(rateLimit.canActivate(second.context)).toBe(true);
  });

  test("two controllers with the same handler name keep separate counters", () => {
    const rateLimit = guard();
    const fake = contextFor(FakeController.prototype.limited, FakeController, "ip-1");
    const other = contextFor(OtherController.prototype.limited, OtherController, "ip-1");

    rateLimit.canActivate(fake.context);
    rateLimit.canActivate(fake.context);
    expect(() => rateLimit.canActivate(fake.context)).toThrow();

    expect(rateLimit.canActivate(other.context)).toBe(true);
  });
});
