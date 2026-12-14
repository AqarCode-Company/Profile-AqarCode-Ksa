/**
 * A fixed-window counter, one window per key.
 *
 * Deliberately small and in-process: it is a speed bump against a script, not a distributed
 * quota. Two API instances count separately, and a restart forgets. That is the honest shape
 * of this without a shared store, and it is enough to stop one client hammering one endpoint.
 */

export interface RateLimitDecision {
  readonly allowed: boolean;
  readonly limit: number;
  readonly remaining: number;
  /** Seconds until the current window ends. 0 while the request is allowed. */
  readonly retryAfterSeconds: number;
}

interface Window {
  count: number;
  resetAt: number;
}

export class FixedWindowLimiter {
  private readonly windows = new Map<string, Window>();

  constructor(
    readonly limit: number,
    readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  /** Counts one request against `key` and says whether it may proceed. */
  take(key: string): RateLimitDecision {
    const now = this.now();
    const existing = this.windows.get(key);

    if (!existing || existing.resetAt <= now) {
      this.windows.set(key, { count: 1, resetAt: now + this.windowMs });
      return { allowed: true, limit: this.limit, remaining: this.limit - 1, retryAfterSeconds: 0 };
    }

    if (existing.count >= this.limit) {
      return {
        allowed: false,
        limit: this.limit,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
      };
    }

    existing.count += 1;
    return {
      allowed: true,
      limit: this.limit,
      remaining: this.limit - existing.count,
      retryAfterSeconds: 0,
    };
  }

  /** Forgets one key, for a caller that has proven itself (a successful sign-in, say). */
  reset(key: string): void {
    this.windows.delete(key);
  }

  /** Drops expired windows so a long-lived process does not grow a map forever. */
  prune(): void {
    const now = this.now();
    for (const [key, window] of this.windows) {
      if (window.resetAt <= now) this.windows.delete(key);
    }
  }

  /** How many keys are being tracked. For tests and for the prune behaviour. */
  get size(): number {
    return this.windows.size;
  }
}
