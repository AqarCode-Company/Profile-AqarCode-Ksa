---
name: public-page
description: Add or change a public page, section, or piece of copy in apps/web-next. Use for anything a visitor sees, including bilingual text, metadata, SEO and the temporary direct-Prisma public routes.
---

# Working on the public site

`apps/web-next` is Next.js on port 3001, bilingual Arabic and English.

## Before you write copy

Read `docs/content/COPY-GOVERNANCE.md`. The rule it enforces:

- Services, pricing and contact details are CMS records. Do not hardcode them into a page.
- Page-level marketing copy and FAQs are code-owned until the remaining CMS work lands.
- Arabic and English are reviewed together. A change to one without the other is half a change.
- Do not invent claims, numbers, clients or capabilities, and do not change business facts without the owner's review.

`docs/content/GLOSSARY.md` holds the agreed terms. Use them.

## Order of work

1. Check whether the content is CMS-owned before editing a page. If it is, the change belongs in the dashboard's data, not in the component.
2. Build the section in the existing page's idiom: the same spacing scale, the same token names from `packages/tokens`, the same heading levels.
3. Both locales, in the same change.
4. Metadata and structured data with the page, not after it.

## The temporary database routes

The public site reads some data directly through Prisma. That is temporary, tracked by #76, and stays until API parity and rollback checks pass. Do not add new direct-Prisma reads without saying so explicitly; prefer the API when a route already exists there.

## Verification

```bash
bun run --cwd apps/web-next typecheck
bun run --cwd apps/web-next test
bun run --cwd apps/web-next build
bun run format:check
```

For anything visual, check both locales at 390, 768, 1024 and 1280 - `docs/quality/screenshots/` shows the expected hero at those widths. Accessibility expectations are in `ACCESSIBILITY.md`; the `a11y-qa` skill covers the audit.
