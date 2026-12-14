# Contributing

## Workflow

1. Create a branch from `main`; do not rewrite published history.
2. Make focused changes with descriptive commits.
3. Run `bun run check` from the repository root before pushing.
4. Open a pull request describing behavior, affected workspaces, and QA evidence; the
   `.github/pull_request_template.md` checklist covers the architecture invariants.

### Patches built on an old base

A patch carries the whole file, not just the change, so applying one built on a commit older
than `main` silently restores whatever version of each file its base happened to carry. That
is how a fix that had already landed was reverted once: a patch based on an older commit
reinstated the previous component file, and the merge looked clean.

Before applying any patch, check its base:

```
git merge-base --is-ancestor <patch-base> origin/main   # is the base on main?
git log --oneline <patch-base>..origin/main -- <each file the patch touches>
```

If the base is behind `origin/main` and any file the patch touches has changed since that
base, diff the patch's version of those files against `origin/main` and keep the newer work.
Never apply a stale-base patch without that diff, and say in the pull request which files
were reconciled and how.

## Code conventions

- Keep route files thin; put page composition in `apps/web/src/app/layouts`.
- Put feature-specific copy and data in `content.ts` beside the feature component.
- Put reusable cross-feature UI in `components/shared` or `components/layout`.
- Never hand-edit `apps/web/src/routeTree.gen.ts`.
- Never add a placeholder implementation to `apps/api` or `apps/admin` without an approved
  architecture change.
- Use `@/*` imports inside `apps/web`; use relative imports in `apps/web/tests`.
- Run `bun run format` before committing; see
  [`docs/development/CODING-STANDARDS.md`](docs/development/CODING-STANDARDS.md).

## Copy and languages

- Marketing copy is written by the team in both Arabic and English, in the same change. The
  owner reviews and owns prices and legal terms only.
- Static copy lives in `apps/web-next/src/i18n/dictionaries`; project, storyboard and technology
  content lives in the database and is edited in the dashboard. Never the same field in both.
- Read [`docs/content/COPY-GOVERNANCE.md`](docs/content/COPY-GOVERNANCE.md) before changing
  user-facing words.

## Security-sensitive changes

- Auth, sessions, CORS or anything that changes what a browser can make the API do: read
  [`docs/security/THREAT-MODEL.md`](docs/security/THREAT-MODEL.md) and
  [`docs/security/CSRF-CORS-REVIEW.md`](docs/security/CSRF-CORS-REVIEW.md) first.
- The dashboard's CSRF protection comes from three things: `SameSite=Lax` on the session cookie,
  Next's Server Action origin check, and `apps/admin/lib/origin.ts`, which `signIn` and
  `signOutAction` call first. Do not add a `serverActions.allowedOrigins` entry, and do not drop
  the origin check from a new action, without a reason written down here.
- The session cookie is `__Host-aq_admin_token`: always `Secure`, `Path=/`, no `Domain`, and its
  life comes from `ADMIN_SESSION_TTL_DAYS` in the contracts package, which the API's session row
  reads too. Set it through `sessionCookieOptions()`, never with hand-written flags.

## Tests and docs

- Add a Bun unit test for new pure logic.
- Update the relevant document under `docs/` when structure or behavior changes.
- Update the security assessment when dependencies, error handling, or deployment headers
  change.
