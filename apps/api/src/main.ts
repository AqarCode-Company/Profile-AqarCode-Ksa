import "reflect-metadata";

import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";

/** Cloud hosts hand the port in PORT; 3002 keeps clear of the site on 3001. */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { cors: false });
  app.enableCors({
    origin: (process.env["CORS_ORIGINS"] ?? "").split(",").filter(Boolean),
    credentials: false,
  });
  const port = Number(process.env["PORT"] ?? 3002);
  // Bind every interface: a container that listens only on loopback is unreachable.
  await app.listen(port, "0.0.0.0");
}

void bootstrap();
