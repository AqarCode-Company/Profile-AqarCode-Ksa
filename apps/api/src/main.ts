import "reflect-metadata";

import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";
import { ReadinessService } from "./health/readiness.service";
import { HttpExceptionFilter } from "./observability/http-exception.filter";
import { requestContextMiddleware } from "./observability/request-context";
import { RequestLoggerMiddleware } from "./observability/request-logger.middleware";

/** Cloud hosts hand the port in PORT; 3002 keeps clear of the site on 3001. */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { cors: false });

  // First, so the audit trail of anything below can say where the request came from.
  app.use(requestContextMiddleware);

  // Registered before routing so every request, including a 404, is logged once.
  const requestLogger = new RequestLoggerMiddleware();
  app.use(requestLogger.use.bind(requestLogger));
  app.useGlobalFilters(new HttpExceptionFilter());

  // Behind a load balancer every request arrives from the proxy's address, which would turn a
  // per-client rate limit into one shared bucket. TRUST_PROXY=1 says one hop of forwarding is
  // ours; leave it unset when the API is reached directly.
  if (process.env["TRUST_PROXY"] === "1") {
    app.getHttpAdapter().getInstance().set("trust proxy", 1);
  }

  app.enableCors({
    origin: (process.env["CORS_ORIGINS"] ?? "").split(",").filter(Boolean),
    credentials: false,
  });

  const port = Number(process.env["PORT"] ?? 3002);
  // Bind every interface: a container that listens only on loopback is unreachable.
  await app.listen(port, "0.0.0.0");

  const readiness = app.get(ReadinessService);
  let closing = false;

  // Fail readiness first, then stop accepting connections and let in-flight requests finish.
  // app.close() runs the lifecycle hooks, which is what disconnects Prisma.
  const shutdown = (signal: NodeJS.Signals): void => {
    if (closing) return;
    closing = true;
    readiness.markShuttingDown();
    process.stdout.write(`${JSON.stringify({ level: "info", msg: "shutdown", signal })}\n`);
    void app.close().then(
      () => process.exit(0),
      () => process.exit(1),
    );
  };

  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
}

void bootstrap();
