import { type INestApplication } from "@nestjs/common";

import { HttpExceptionFilter } from "./observability/http-exception.filter";
import { requestContextMiddleware } from "./observability/request-context";
import { RequestLoggerMiddleware } from "./observability/request-logger.middleware";

/**
 * Shared HTTP configuration for the long-running server and Vercel's function adapter.
 * Keeping this in one place prevents production from silently skipping request context,
 * sanitized error responses, or request logs.
 */
export function configureApiApp(app: INestApplication): void {
  app.use(requestContextMiddleware);

  const requestLogger = new RequestLoggerMiddleware();
  app.use(requestLogger.use.bind(requestLogger));
  app.useGlobalFilters(new HttpExceptionFilter());

  // Only trust the single proxy hop configured by the deployment owner.
  if (process.env["TRUST_PROXY"] === "1") {
    app.getHttpAdapter().getInstance().set("trust proxy", 1);
  }

  app.enableCors({
    origin: (process.env["CORS_ORIGINS"] ?? "").split(",").filter(Boolean),
    credentials: false,
  });
}
