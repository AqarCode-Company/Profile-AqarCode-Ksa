import { randomUUID } from "node:crypto";

import { Injectable, type NestMiddleware } from "@nestjs/common";
import type { NextFunction, Request, Response } from "express";

export const REQUEST_ID_HEADER = "x-request-id";

export type RequestWithId = Request & { requestId?: string };

/**
 * One JSON line per finished request: method, path without the query string, status,
 * duration and the request id. Bodies, headers, cookies and tokens are never logged.
 */
@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  use(req: RequestWithId, res: Response, next: NextFunction): void {
    const incoming = req.headers[REQUEST_ID_HEADER];
    const requestId =
      typeof incoming === "string" && incoming.length > 0 && incoming.length <= 64
        ? incoming
        : randomUUID();

    req.requestId = requestId;
    res.setHeader(REQUEST_ID_HEADER, requestId);

    const startedAt = process.hrtime.bigint();
    res.on("finish", () => {
      const durationMs = Math.round(Number(process.hrtime.bigint() - startedAt) / 1e6);
      process.stdout.write(
        `${JSON.stringify({
          level: res.statusCode >= 500 ? "error" : "info",
          msg: "request",
          requestId,
          method: req.method,
          route: (req.originalUrl ?? req.url ?? "").split("?")[0],
          status: res.statusCode,
          durationMs,
        })}\n`,
      );
    });

    next();
  }
}
