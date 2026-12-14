import { type CanActivate, type ExecutionContext, Injectable, SetMetadata } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request, Response } from "express";

import {
  type RateLimitOptions,
  RateLimitService,
  RateLimitedException,
} from "./rate-limit.service";

export const RATE_LIMIT_KEY = "rate_limit";

/** Puts a limit on one route: `@RateLimit({ limit: 5, windowMs: 10 * 60 * 1000 })`. */
export function RateLimit(options: RateLimitOptions): MethodDecorator {
  return SetMetadata(RATE_LIMIT_KEY, options);
}

/** Who a request counts against. `req.ip` already honours the trust-proxy setting in main.ts. */
export function clientKey(request: Request): string {
  return request.ip ?? request.socket?.remoteAddress ?? "unknown";
}

/**
 * The limiter, as a guard. Registered globally, it does nothing to a route that carries no
 * `@RateLimit`, so a route opts in where it makes sense instead of every route paying for a
 * counter it does not need.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly limits: RateLimitService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const options = this.reflector.getAllAndOverride<RateLimitOptions | undefined>(RATE_LIMIT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!options) return true;

    this.limits.prune();

    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    // Controller and handler together, so two controllers with a `submit` keep separate counters.
    const route = `${context.getClass().name}.${context.getHandler().name}`;

    const decision = this.limits.take(route, clientKey(request), options);
    if (decision.allowed) return true;

    http.getResponse<Response>().setHeader("retry-after", String(decision.retryAfterSeconds));
    throw new RateLimitedException(decision.retryAfterSeconds);
  }
}
