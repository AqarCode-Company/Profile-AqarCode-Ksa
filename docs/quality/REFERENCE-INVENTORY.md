# Reference inventory

`scripts/reference-inventory.mjs` lists files that nothing in the repository appears to
reference. It is the evidence step for removing code, not a verdict: every candidate is
checked against the four things that reach a file without an import - the framework, the test
runner, the build config and the database.

```bash
node scripts/reference-inventory.mjs
```

## How it decides

For every `.ts`, `.tsx`, `.mjs` and `.css` file under `apps/web-next/src`, `apps/web-next/app`,
`apps/admin`, `apps/api/src` and `packages`, it looks for the file's path, its `@/` alias form
and its bare name inside every source, config, workflow and doc file in the repository. A file
with no hit is reported.

## Classes it cannot judge, checked by hand every time

- **Framework entry points** - `page.tsx`, `layout.tsx`, `route.ts`, `not-found.tsx`,
  `error.tsx`, `loading.tsx`, `sitemap.ts`, `robots.ts` and the metadata files are reached by
  Next.js, not by an import. The script skips them by name.
- **Test files** - `bun test` discovers `*.test.ts` by glob. Nothing imports them, and they are
  not dead. The script reports them; the list is ignored.
- **Build configuration** - `next.config.ts`, `postcss.config.mjs`, `next-env.d.ts` and
  `prettier.config.mjs` are read by their tools.
- **Paths built at runtime** - an asset whose name is assembled in code looks unreferenced.
  `src/features/projects/covers.ts` builds the `-700.webp` srcset with
  `coverImage.replace(".webp", "-700.webp")`, and `tests/project-catalogue.test.ts` asserts each
  one exists, so all twenty `-700.webp` files stay.

## What this pass removed

Each item below had zero references in code, tests, build config, workflows, docs or seeds.

| Removed                                                                   | Evidence                                                                                                     |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `apps/web-next/src/features/experience/Experience.tsx` and `RoleCard.tsx` | Nothing imports either file; `RoleCard` is imported only by `Experience.tsx`.                                |
| `apps/web-next/src/features/expertise/Expertise.tsx`                      | No import, no dynamic import, no reference outside a line in `docs/quality/QA-STRATEGY.md`.                  |
| `apps/web-next/src/app/config/seo.ts`                                     | `createDocumentMeta` has one occurrence in the repository: its own definition.                               |
| `apps/web-next/src/i18n/dictionaries/{en,ar}/expertise.ts`                | Only `Expertise.tsx` read `t.expertise`; the nav label "Approach" lives in `navigation.ts` and is untouched. |
| `apps/web-next/public/images/portrait-cutout-{480,848}.{avif,webp}`       | The About page renders `about-portrait-art-{640,1024}.jpg`; no builder produces the `portrait-cutout` names. |

Kept, deliberately:

- `i18n/dictionaries/{en,ar}/experience.ts` - reported by the script but imported by
  `tests/hero-figures.test.ts`, which checks the hero's figures against the catalogue.
- The `-700.webp` images, for the runtime srcset reason above.

## After the removal

`262 source files scanned, 13 unreferenced` - every one of the thirteen is an entry point, a
test file or a build config from the list above. Typecheck, the 82 web tests, the API tests and
both production builds pass.

## Follow-ups this inventory found but did not act on

- `apps/web-next/src/i18n/dictionaries/*/navigation.ts` still carries an `expertise` label
  ("Approach") and `features/services/Services.tsx` still uses `id="expertise"` as an anchor.
  Both are live and consistent with each other; nothing to remove.
- Duplicate helpers and CSS rules were not audited here. The script answers "is this file
  reached", not "is this function duplicated"; that is a separate pass.
