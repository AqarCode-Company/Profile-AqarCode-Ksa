import "reflect-metadata";

import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";
import { configureApiApp } from "./configure-api-app";
import { ReadinessService } from "./health/readiness.service";

/** Cloud hosts hand the port in PORT; 3002 keeps clear of the site on 3001. */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { cors: false });
  configureApiApp(app);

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
