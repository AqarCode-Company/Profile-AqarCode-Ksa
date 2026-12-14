import { HttpException, HttpStatus, Injectable, Optional } from "@nestjs/common";

import { FixedWindowLimiter, type RateLimitDecision } from "./fixed-window";

/** What a route asks for. `windowMs` is the length of the counting window. */
export interface RateLimitOptions {
  readonly limit: number;
  readonly windowMs: number;
}

/**
 * One limiter per route, kept for the life of the process.
 *
 * Keyed by the route rather than by the limit, so two routes that happen to share a limit do
 * not share a counter: a client exhausting the contact form must not be pushed out of signing
 * in.
 */
@Injectable()
export class RateLimitService {
  private readonly limiters = new Map<string, FixedWindowLimiter>();

  constructor(@Optional() private readonly now: () => number = Date.now) {}

  take(route: string, clientKey: string, options: RateLimitOptions): RateLimitDecision {
    return this.limiterFor(route, options).take(clientKey);
  }

  reset(route: string, clientKey: string): void {
    this.limiters.get(route)?.reset(clientKey);
  }

  /** Called on each request: cheap, and keeps the map from growing with dead keys. */
  prune(): void {
    for (const limiter of this.limiters.values()) limiter.prune();
  }

  private limiterFor(route: string, options: RateLimitOptions): FixedWindowLimiter {
    const existing = this.limiters.get(route);
    if (existing) return existing;

    const limiter = new FixedWindowLimiter(options.limit, options.windowMs, this.now);
    this.limiters.set(route, limiter);
    return limiter;
  }
}

/**
 * A refusal the client can act on: the global exception filter passes the code through
 * because the body carries `ok: false` explicitly.
 */
export class RateLimitedException extends HttpException {
  constructor(readonly retryAfterSeconds: number) {
    super({ ok: false, error: "rate_limited" }, HttpStatus.TOO_MANY_REQUESTS);
  }
}
