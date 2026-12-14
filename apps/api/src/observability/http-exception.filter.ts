import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import type { Response } from "express";

import type { RequestWithId } from "./request-logger.middleware";

/**
 * The only error body a client sees: a stable code and the request id. Server faults are
 * logged as one structured line with the error's name and nothing from its message, which
 * can carry connection strings or row contents.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<RequestWithId>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const requestId = request.requestId ?? null;
    const named = clientErrorCode(exception);

    if (status >= 500) {
      process.stdout.write(
        `${JSON.stringify({
          level: "error",
          msg: "unhandled_error",
          requestId,
          method: request.method,
          route: (request.originalUrl ?? request.url ?? "").split("?")[0],
          errorName: exception instanceof Error ? exception.name : "UnknownError",
        })}\n`,
      );
    }

    response.status(status).json({
      ok: false,
      error: status >= 500 ? "internal_error" : (named ?? "request_failed"),
      requestId,
    });
  }
}

/**
 * A code the thrower named on purpose, such as `rate_limited`. Only an exception body that says
 * `ok: false` qualifies: a framework exception's body has no `ok` field, so its message can
 * never reach a client through here.
 */
function clientErrorCode(exception: unknown): string | null {
  if (!(exception instanceof HttpException)) return null;

  const body = exception.getResponse();
  if (typeof body !== "object" || body === null) return null;

  const record = body as Record<string, unknown>;
  return record["ok"] === false && typeof record["error"] === "string" ? record["error"] : null;
}
