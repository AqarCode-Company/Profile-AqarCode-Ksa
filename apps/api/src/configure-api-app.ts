import { type INestApplication } from "@nestjs/common";

import { HttpExceptionFilter } from "./observability/http-exception.filter";
import { requestContextMiddleware } from "./observability/request-context";
import { RequestLoggerMiddleware } from "./observability/request-logger.middleware";

export interface ApiAppOptions {
  /** Number of trusted proxy hops, when the platform guarantees sanitized forwarding headers. */
  readonly trustProxyHops?: number;
}

/**
 * Shared HTTP configuration for the long-running server and Vercel's function adapter.
 * Keeping this in one place prevents production from silently skipping request context,
 * sanitized error responses, or request logs.
 */
export function configureApiApp(app: INestApplication, options: ApiAppOptions = {}): void {
  app.use(requestContextMiddleware);

  const requestLogger = new RequestLoggerMiddleware();
  app.use(requestLogger.use.bind(requestLogger));
  app.useGlobalFilters(new HttpExceptionFilter());

  // The Vercel adapter passes one hop explicitly. Long-running hosts must opt in via env.
  const trustProxyHops = options.trustProxyHops ?? (process.env["TRUST_PROXY"] === "1" ? 1 : 0);
  if (trustProxyHops > 0) {
    app.getHttpAdapter().getInstance().set("trust proxy", trustProxyHops);
  }

  app.enableCors({
    origin: (process.env["CORS_ORIGINS"] ?? "").split(",").filter(Boolean),
    credentials: false,
  });
}
