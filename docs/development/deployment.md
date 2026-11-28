# Deployment

## Why the previous Vercel deploy returned 404

The Vite config hard-coded Nitro's `cloudflare-module` preset. That build emits a Cloudflare
worker (`.output/server/index.mjs` plus `wrangler.json`), which Vercel cannot invoke. Vercel
therefore served only the public files (`/robots.txt`, `/favicon.svg`) and returned its own
platform `NOT_FOUND` for `/` — there was no static `index.html` and no Vercel function.

The fix selects the Nitro preset by Vite mode:

| Command                | Vite mode     | Nitro preset        | Output                                |
| ---------------------- | ------------- | ------------------- | ------------------------------------- |
| `bun run build`        | `production`  | `cloudflare-module` | `apps/web/.output/`                   |
| `bun run build:vercel` | `vercel`      | `vercel`            | `.vercel/output/` at the project root |
| `bun run dev`          | `development` | `cloudflare-module` | none (dev server)                     |

The mode is set explicitly by the script, so deployment does not depend on Vercel system
environment variables being enabled.

## Vercel project settings (recommended: repository root)

Keep **Root Directory** empty (repository root). `vercel.json` at the root supplies:

- `framework: null` — "Other" preset, preventing Vite auto-detection from looking for `dist`.
- `outputDirectory: null` — clears any stale Output Directory setting from an earlier deploy.
- `installCommand: bun install --frozen-lockfile` — workspace install from the root.
- `buildCommand: bun run build:vercel` — builds the SSR function, copies the Build Output API
  directory to the project root, and verifies it.
- `bunVersion: 1.4.4` — ensures Vercel provisions Bun. The SSR function still runs on Node 24
  because `package.json` sets `engines.node`, as recommended by Nitro's Vercel preset.
- Baseline security headers (`nosniff`, frame denial, referrer policy, permissions policy, HSTS).

No environment variables are required. Do **not** set `DANGEROUSLY_DEPLOY_VULNERABLE_TANSTACK_START_XSS`
— the deployed framework version is patched.

## Alternative: Root Directory = `apps/web`

If the Vercel project is configured with Root Directory `apps/web`, `apps/web/vercel.json` is used
instead. It sets the same framework/output settings and runs `bun run build:vercel` from the app
directory; Nitro then writes `.vercel/output` directly where Vercel expects it, so no copy step
is needed. `bun install` from that directory resolves the workspace root automatically.

Only one `vercel.json` is active per deployment: the one at the configured Root Directory.

## Verify a deployment build locally

```bash
bun install --frozen-lockfile
bun run build:vercel
```

The second command runs `scripts/prepare-vercel.mjs` and `scripts/verify-vercel.mjs`, which
assert that:

- `.vercel/output/config.json` is Build Output API v3 and routes unmatched requests to `/__server`;
- static files are checked before the SSR function;
- `__server.func/index.mjs` and its runtime config exist;
- static assets (robots, favicons) were emitted;
- the emitted handler returns **200** for `/` and renders the portfolio HTML locally.

A normal `bun run check` still verifies the Cloudflare build; Vercel verification is a separate
gate because it requires the Vercel-mode build.

## After deploying

Confirm all of the following on the deployment URL:

```bash
curl -I https://<deployment>.vercel.app/          # 200, security headers present
curl -I https://<deployment>.vercel.app/robots.txt # 200 static file
curl -I https://<deployment>.vercel.app/favicon.svg # 200 static file
```

`/` must return the rendered portfolio, not the Vercel `NOT_FOUND` page or the app's own 404.
A platform 404 with an `fra1::…` / `iad1::…` identifier means the Build Output API directory was
not found at the configured Root Directory — recheck the two settings above.
