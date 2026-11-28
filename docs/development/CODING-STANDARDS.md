# Coding standards

These rules apply to `apps/web`, the only workspace with implementation code. They exist to keep
the frontend maintainable as features and teams are added.

## TypeScript

- Strict TypeScript is mandatory; `bun run typecheck` must pass with no errors.
- Prefer explicit return types on exported functions and named types over `any`.
- Keep data structures colocated with the feature that owns them. Cross-application DTOs belong
  in `packages/contracts` only when a real API exists.
- Use the `@/*` alias for `apps/web/src/*` in application code. Tests import source by relative
  path because Bun does not need Vite's alias resolution.

## File and feature boundaries

- `src/routes/` contains only route definitions, metadata, and composition. No filtering,
  formatting, or data-shaping logic belongs there.
- `src/features/<name>/` owns its component, `content.ts` for copy/data, and any feature-only
  helpers. Pure logic that needs tests goes in a separate module such as `selection.ts`.
- `src/components/ui/` is for generated Radix primitives; `shared/` for components used by
  multiple features; `layout/` for app chrome.
- `src/app/` owns configuration, constants, providers, and page/layout composition.
- `src/lib/` owns runtime helpers (error capture, formatting, reporting, motion); generic pure
  helpers belong in `src/utils/`. `src/services/` is reserved for typed API access.
- Do not edit `routeTree.gen.ts`. Do not add barrel exports that only re-export one module.

## Components

- Keep components focused and small; extract a child when a file grows past roughly 200 lines or
  mixes unrelated responsibilities.
- Preserve accessible semantics: real buttons for actions, descriptive `alt` text, labels for
  controls, and visible focus states. Do not replace semantic elements with `div` handlers.
- Keep responsive behavior: mobile-first classes with explicit breakpoints, and verify changes
  at small and large viewport widths.
- Do not introduce a new visual system. Design tokens and animations live in
  `src/styles/app.css`; reuse them before adding new CSS.
- Do not add a dependency for a behavior that can be expressed with existing utilities.

## Quality gates

Before every pull request, from the repository root:

```bash
bun run check
```

That runs ESLint, strict TypeScript, Prettier, unit tests, production build, and build artifact
verification in CI order. `bun install --frozen-lockfile` must also succeed. See
[`LOCAL-SETUP.md`](LOCAL-SETUP.md) and [`testing.md`](testing.md).

## Commits and reviews

- Use descriptive, imperative commit messages scoped to one concern (structure, refactor, tests,
  docs). Never rewrite published history or force-push.
- Keep generated artifacts and local output out of commits; `.gitignore` covers `.output`,
  `.tanstack`, and `.wrangler`.
- Reviews must confirm that routes stay thin, placeholders stay unimplemented, no vendor-specific
  integration is reintroduced, and documented technical debt is not silently changed.
