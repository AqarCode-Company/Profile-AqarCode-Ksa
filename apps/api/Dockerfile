# The API is a Bun workspace member: the contracts package and the lockfile live at the
# repository root, so the build context is the repository root, not apps/api.
FROM oven/bun:1.4.4 AS build
WORKDIR /app

COPY . .
RUN bun install --frozen-lockfile
RUN bun run --cwd packages/contracts build
RUN bun run --cwd apps/api db:generate
RUN bun run --cwd apps/api build

FROM oven/bun:1.4.4-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
COPY --from=build /app/packages/contracts/package.json ./packages/contracts/package.json
COPY --from=build /app/packages/contracts/dist ./packages/contracts/dist

ENV PORT=3002
EXPOSE 3002
CMD ["bun", "apps/api/dist/main.js"]
