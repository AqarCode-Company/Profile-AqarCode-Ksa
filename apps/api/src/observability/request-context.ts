import { AsyncLocalStorage } from "node:async_hooks";

import type { NextFunction, Request, Response } from "express";

/**
 * The facts about a request that a deeper layer needs but does not receive as an argument.
 *
 * The audit record wants the client address, and it is written six layers down in a service
 * that was handed an `AdminUser` and nothing else. Threading `ip` through every service
 * signature for one optional field would put a transport detail in every domain call; this
 * keeps it in one place and out of the way.
 */
export interface RequestContext {
  readonly ip: string | null;
  readonly userAgent: string | null;
}

const storage = new AsyncLocalStorage<RequestContext>();

/** Runs `work` inside `context`, so anything it awaits can ask for it. */
export function runWithRequestContext<T>(context: RequestContext, work: () => T): T {
  return storage.run(context, work);
}

/** The context of the request being served, or null outside a request. */
export function currentRequestContext(): RequestContext | null {
  return storage.getStore() ?? null;
}

/** Opens the context for one request and hands control on. Registered before routing. */
export function requestContextMiddleware(req: Request, _res: Response, next: NextFunction): void {
  runWithRequestContext({ ip: req.ip ?? null, userAgent: req.header("user-agent") ?? null }, next);
}
