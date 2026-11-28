# Contributing

## Workflow

1. Create a branch from `main`; do not rewrite published history.
2. Make focused changes with descriptive commits.
3. Run `bun run check` from the repository root before pushing.
4. Open a pull request describing behavior, affected workspaces, and QA evidence; the
   `.github/pull_request_template.md` checklist covers the architecture invariants.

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

## Tests and docs

- Add a Bun unit test for new pure logic.
- Update the relevant document under `docs/` when structure or behavior changes.
- Update the security assessment when dependencies, error handling, or deployment headers
  change.
