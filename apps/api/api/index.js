/**
 * Vercel entry point for the NestJS API.
 *
 * The Nest application is created once per warm lambda and reused: bootstrapping the
 * modules and the Prisma client on every request would be slow. Nest builds its own Express
 * instance, and every request is handed to that instance, so the routes and their paths are
 * exactly the ones declared in src/.
 */
require("reflect-metadata");

const { NestFactory } = require("@nestjs/core");

const { AppModule } = require("../dist/app.module");
const { configureApiApp } = require("../dist/configure-api-app");

let serverPromise = null;

async function buildServer() {
  const app = await NestFactory.create(AppModule, { cors: false, logger: ["error", "warn"] });
  // Vercel sanitizes X-Forwarded-For at its edge; trust only its single forwarded hop.
  configureApiApp(app, { trustProxyHops: 1 });
  await app.init();
  return app.getHttpAdapter().getInstance();
}

module.exports = async function handler(request, response) {
  if (!serverPromise) serverPromise = buildServer();
  try {
    const server = await serverPromise;
    server(request, response);
  } catch (error) {
    serverPromise = null;
    console.error("[api] failed to start", error);
    response.status(500).json({ error: "api_unavailable" });
  }
};
