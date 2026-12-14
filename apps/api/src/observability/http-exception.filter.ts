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
      error: status >= 500 ? "internal_error" : "request_failed",
      requestId,
    });
  }
}
