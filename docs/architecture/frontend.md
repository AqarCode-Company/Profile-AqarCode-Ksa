# Frontend structure

`apps/web` keeps React 19, TypeScript, TanStack Start/Router/Query, Tailwind CSS 4, Vite,
Radix primitives, and the existing Motion-style CSS utilities. The framework was not
replaced during migration.

## Directory layout

```text
apps/web/
├── public/                  favicon, robots.txt
├── src/
│   ├── app/
│   │   ├── config/          site, SEO, theme constants
│   │   ├── constants/       navigation data
│   │   ├── layouts/         RootShell, HomePage, ErrorPage, NotFoundPage
│   │   └── providers/       QueryProvider
│   ├── assets/              imported images
│   ├── components/
│   │   ├── layout/          SiteNav, ScrollProgress, ThemeToggle
│   │   ├── shared/          Reveal, SectionHeader, SpotlightCard, Figure, WaveDivider
│   │   └── ui/              retained Radix button primitive
│   ├── features/
│   │   ├── hero/            Hero + content
│   │   ├── about/           About + content
│   │   ├── projects/        Projects, ProjectCard, filters, pagination, selection, content
│   │   ├── expertise/       Expertise + content
│   │   ├── experience/      Experience, RoleCard, content
│   │   ├── statistics/      Statistics + content
│   │   └── contact/         Contact, Footer, content
│   ├── hooks/               use-count-up, use-reveal, use-spotlight
│   ├── lib/                 error formatting/capture/reporting, motion
│   ├── routes/              file routes only
│   ├── services/            reserved typed data-access layer (README only)
│   ├── styles/app.css       design tokens and animations
│   ├── types/               shared frontend types
│   ├── utils/cn.ts          class-name helper
│   ├── router.tsx           router factory + QueryClient context
│   ├── routeTree.gen.ts     GENERATED — do not edit
│   ├── server.ts            custom SSR fetch wrapper
│   └── start.ts             Start middleware and CSRF configuration
└── tests/                   Bun unit tests
```

## Rules

- `routes/*.tsx` contain `createFileRoute`, thin `head`, and a component reference. They do
  not import feature internals directly except through `app/layouts/HomePage`.
- `app/layouts/HomePage.tsx` owns page composition and preserves the original section order:
  `ScrollProgress`, `SiteNav`, `Hero`, `Statistics`, `Projects`, `Expertise`, `Experience`,
  `About`, `Contact`, `Footer`.
- Feature content (copy, arrays, credentials, roles) lives in `content.ts` next to the
  component that renders it. Pure projection logic lives in files such as
  `features/projects/selection.ts` so it can be unit-tested without a DOM.
- Shared presentational components that appear in multiple features live in
  `components/shared`. App-chrome components live in `components/layout`.
- Hooks remain in `hooks`; generic pure helpers live in `utils`, and error/runtime helpers live
  in `lib`. `services/` is reserved but intentionally empty of code until an API exists.
- Imports use the `@/*` alias mapped to `src/*`. The alias is configured in
  `apps/web/tsconfig.json` and resolved by Vite's `resolve.tsconfigPaths: true`.
- Design tokens and animations were moved to `src/styles/app.css` without a redesign. Its
  Tailwind `@source ".."` keeps scanning `src`.

## UI primitives

The original generated Radix primitive set was reduced to the one primitive actually used by
the rendered UI (`components/ui/button.tsx`). Its dependencies (`@radix-ui/react-slot`,
`class-variance-authority`, `clsx`, `tailwind-merge`) remain declared. `components.json`
points at the new CSS and alias paths so future primitives can be generated consistently.

## Tests

Tests import source through relative paths from `apps/web/tests`, so they do not depend on
runtime alias resolution. See [testing guide](../development/testing.md).
