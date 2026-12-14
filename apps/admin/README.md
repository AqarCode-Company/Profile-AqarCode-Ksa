# `apps/admin` — the AqarCode dashboard

A Next.js app that manages the site's content through the API. It never touches the
database: every read and write goes through `apps/api` on a bearer token.

## What it does

- **Sign in / sign out** — `POST /admin/login` answers a token, kept in an httpOnly cookie
  (`__Host-aq_admin_token`). The password never reaches the browser again.
- **Overview** — the counters, the newest messages and the last audit lines.
- **Projects** — list, search, filter, create, edit, delete, publish and unpublish, with
  the Arabic and English copy side by side.
- **Messages** — the contact-form inbox, with the status a message moves through
  (`NEW` → `READ` → `REPLIED` → `ARCHIVED`).
- **Team** — the admin accounts and their roles. Owners manage the team; editors do not.
- **Audit log** — every sign-in and every change, with who and when.

The API enforces the same role rules on every call (`apps/api/src/admin/permissions.ts`);
hiding a button in the dashboard is not authorization.

## Running it

```bash
bun install
bun run --cwd packages/contracts build
API_BASE_URL=http://127.0.0.1:3002 bun run --cwd apps/admin dev   # http://127.0.0.1:3004
```

`API_BASE_URL` is the only environment variable. It defaults to `http://127.0.0.1:3002`,
the API's own dev port.

## Design

The dashboard wears the site's clothes rather than inventing a second language: the
tokens in `app/globals.css` are the ones in `apps/web-next/src/styles/app.css` (Midnight,
Surface, Teal, Amber, Ice, Mist), the same Cairo and Space Grotesk families, the same
radii, shadows and RTL rules. Arabic is the interface language, `dir="rtl"` on the root.

- Sidebar: permanent from `lg` up, an off-canvas drawer below it.
- Header: section title, unread count, theme switch, link to the live site.
- Tables on wide screens, stacked cards on phones — same row, same actions.

## Checks

```bash
bun run --cwd apps/admin typecheck
bun run --cwd apps/admin build
```
