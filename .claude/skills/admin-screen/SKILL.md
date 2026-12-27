---
name: admin-screen
description: Add or change a screen in apps/admin - a list, a form, a detail view, a server action, or the API client call behind one. Use for anything that renders or mutates in the dashboard.
---

# Working in the dashboard

`apps/admin` is Next.js on port 3004. It reads and writes through `apps/api` over HTTP with a server-side bearer session. It does not import Prisma and does not touch the database.

## Order of work

1. **Contract first.** If the screen needs a shape that does not exist, add it to `packages/contracts` and build that package. The dashboard imports types from there, not from `apps/api`.
2. **Client call second.** Extend the server-side API client with the call. The bearer token stays server-side; it never reaches a client component.
3. **Screen third.** Server component for the read, server action for the write.
4. **Test the behavior that can break:** the session cookie, the origin check on server actions, and any shaping the screen does. `bun test --cwd apps/admin` covers those.

## Session rules

The cookie is `__Host-aq_admin_token`. Build its options with `sessionCookieOptions()` so Secure, Path, SameSite and lifetime stay aligned with the API. Never hand-roll the cookie attributes.

## Verification

```bash
bun run --cwd packages/contracts build   # if contracts changed
bun run --cwd apps/admin typecheck
bun run --cwd apps/admin test
bun run --cwd apps/admin build           # when the build path changed
bun run format:check
```

## Boundaries

- No site pages here. Public routes belong in `apps/web-next`.
- No Prisma models here.
- Do not restore the removed `apps/web-next/app/[locale]/admin` dashboard. Management lives here.

## Copy

Dashboard copy is operational, not marketing, but it is still bilingual where the UI is. Match the existing tone in the screens around it rather than inventing a new voice.
