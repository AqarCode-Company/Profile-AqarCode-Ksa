import { describe, expect, test } from "bun:test";

import { FixedWindowLimiter } from "./fixed-window";

function limiterAt(
  limit: number,
  windowMs: number,
): { limiter: FixedWindowLimiter; advance: (ms: number) => void } {
  let clock = 1_000_000;
  const limiter = new FixedWindowLimiter(limit, windowMs, () => clock);
  return { limiter, advance: (ms: number) => (clock += ms) };
}

describe("fixed window limiter", () => {
  test("allows up to the limit, then refuses with the seconds left in the window", () => {
    const { limiter, advance } = limiterAt(3, 60_000);

    expect(limiter.take("ip-1").allowed).toBe(true);
    expect(limiter.take("ip-1").allowed).toBe(true);
    const third = limiter.take("ip-1");
    expect(third.allowed).toBe(true);
    expect(third.remaining).toBe(0);

    const fourth = limiter.take("ip-1");
    expect(fourth.allowed).toBe(false);
    expect(fourth.retryAfterSeconds).toBe(60);

    advance(30_000);
    expect(limiter.take("ip-1").retryAfterSeconds).toBe(30);
  });

  test("starts a fresh window once the old one expires", () => {
    const { limiter, advance } = limiterAt(1, 60_000);

    expect(limiter.take("ip-1").allowed).toBe(true);
    expect(limiter.take("ip-1").allowed).toBe(false);

    advance(60_000);
    expect(limiter.take("ip-1").allowed).toBe(true);
  });

  test("counts each key separately", () => {
    const { limiter } = limiterAt(1, 60_000);

    expect(limiter.take("ip-1").allowed).toBe(true);
    expect(limiter.take("ip-1").allowed).toBe(false);
    expect(limiter.take("ip-2").allowed).toBe(true);
  });

  test("a reset lets the same key through again", () => {
    const { limiter } = limiterAt(1, 60_000);

    limiter.take("ip-1");
    expect(limiter.take("ip-1").allowed).toBe(false);

    limiter.reset("ip-1");
    expect(limiter.take("ip-1").allowed).toBe(true);
  });

  test("prune drops expired keys and keeps live ones", () => {
    const { limiter, advance } = limiterAt(2, 60_000);

    limiter.take("ip-1");
    advance(30_000);
    limiter.take("ip-2");
    expect(limiter.size).toBe(2);

    advance(30_000);
    limiter.prune();
    expect(limiter.size).toBe(1);
    expect(limiter.take("ip-1").allowed).toBe(true);
  });
});
