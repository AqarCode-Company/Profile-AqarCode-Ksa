# Development setup

## Prerequisites

- Bun `>= 1.2.0`. The tested version is pinned in `.bun-version` (`1.4.4`).
- No environment variables are required. `.env.example` documents this explicitly.
- Optional: Node.js 24+ if a third-party tool in your editor requires a Node binary. The
  application itself runs on Bun.

## Install and run

```bash
bun install --frozen-lockfile
bun run dev
```

Open <http://localhost:3000>. The dev server port is configured in
`apps/web/vite.config.ts`.

## Common commands

Run all commands from the repository root:

```bash
bun run lint
bun run typecheck
bun run format:check
bun run test
bun run build
bun run verify:build
bun run check
```

`bun run check` runs the gates in CI order and is the recommended pre-push command.

To work only in the frontend:

```bash
bun run --cwd apps/web dev
bun run --cwd apps/web typecheck
```

## Formatting and line endings

Prettier is configured in `packages/config/prettier.config.mjs`; root `format` scripts pass it
explicitly. The repository-level `.prettierrc` mirrors the same rules as an editor fallback and
for ESLint's Prettier rule. `.editorconfig` and `.gitattributes` require LF endings. Run
`bun run format` before committing if a file was created by a tool that emits CRLF.

`apps/web/src/routeTree.gen.ts` is excluded from Prettier and ESLint because TanStack Router
owns its contents.

## Troubleshooting

| Symptom                                       | Resolution                                                                                         |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Route type errors after adding a route file   | Let the Vite plugin regenerate `routeTree.gen.ts`; do not edit it manually.                        |
| `@/...` import fails outside Vite             | Check the `@/*` path in `apps/web/tsconfig.json` and use relative imports in tests.                |
| `verify:build` reports missing SSR error page | Re-run `bun run build`; the check reads `apps/web/.output`.                                        |
| Install reports lockfile drift                | Run `bun install`, review `bun.lock`, and commit the change.                                       |
| Prettier reports CRLF differences             | Run `bun run format`; check `.gitattributes` is present.                                           |
| Dev log says Wrangler is not installed        | Non-blocking cloudflare-dev emulation warning; install Wrangler only if local emulation is needed. |

## Adding a feature

1. Create `apps/web/src/features/<name>/` with the component and a `content.ts` for copy/data.
2. Put reusable cross-feature UI in `components/shared` or `components/layout`.
3. Extract pure logic into a testable module and add a test under `apps/web/tests`.
4. Keep `routes/index.tsx` thin; compose the feature in `app/layouts/HomePage.tsx`.
5. Run `bun run check`.
