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
  await app.listen(Number(process.env["PORT"] ?? 3002));
}

void bootstrap();
