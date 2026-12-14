# syntax=docker/dockerfile:1
#
# The public site, apps/web-next, as a container. Bun installs and builds from the
# workspace lockfile; the runtime stage carries only Next.js's standalone output, so the
# image ships no dev dependencies and no source.

FROM oven/bun:1.4.4 AS builder
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1
# Read by apps/web-next/next.config.ts. Vercel builds its own output, so this flag is what
# keeps the hosted deployment untouched by the container build.
ENV NEXT_OUTPUT_STANDALONE=1
# Placeholder for `prisma generate` and for modules that read the variable while building.
# It lives in the builder stage only; the running container takes the real value from its
# environment (`docker run -e DATABASE_URL=...`).
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build

COPY . .

RUN bun install --frozen-lockfile \
  && bun run --cwd packages/contracts build \
  && bun run --cwd apps/web-next db:generate \
  && bun run --cwd apps/web-next build

FROM node:24-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs

# The standalone output already contains the traced server and its dependencies.
COPY --from=builder --chown=nextjs:nodejs /app/apps/web-next/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/web-next/.next/static ./apps/web-next/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/web-next/public ./apps/web-next/public

USER nextjs
EXPOSE 3000

# Database-backed routes (projects, contact, admin) need DATABASE_URL at runtime; the rest
# of the site renders without it.
CMD ["node", "apps/web-next/server.js"]
