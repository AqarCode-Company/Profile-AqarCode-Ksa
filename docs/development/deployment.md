# Deployment

Three Vercel projects on the same repository, one per app. Vercel reads `vercel.json` from a
project's Root Directory, never from the repository root.

| Project          | Root Directory  | What it serves                                 |
| ---------------- | --------------- | ---------------------------------------------- |
| `ms-real-estate` | `apps/web-next` | the public site, <https://aqarcode.vercel.app> |
| `aqarcode-api`   | `apps/api`      | the API as a serverless function               |
| (later)          | `apps/admin`    | the dashboard                                  |

## The site

`apps/web-next/vercel.json` holds the build-skip command and the cache headers.

- `ignoreCommand`: `git diff --quiet HEAD^ HEAD -- .`. Vercel skips the build when the command
  exits 0, so a commit that touches nothing under `apps/web-next` spends no deployment. The
  free plan counts deployments per day.
- `headers`: immutable cache headers for `/images/*`, `/favicon.svg` and `/og-image.jpg`.

## The API

`apps/api/vercel.json` builds the workspace, the contracts package, the Prisma client and the
compiled API, then rewrites every path to `api/index.js`, which boots the Nest app once per warm
lambda. `DATABASE_URL` must be the pooled Neon connection string with `?schema=aqarcode`.

## Database

Neon project `AqarCode-Company`, branch `production`, schema `aqarcode`. Migrations are applied
with `bun run --cwd apps/api db:migrate`.

## After a deploy

```bash
curl -sI https://aqarcode.vercel.app/favicon.svg | grep -i cache-control   # immutable expected
curl -s https://<api-url>/health                                          # {"status":"ok"}
```
