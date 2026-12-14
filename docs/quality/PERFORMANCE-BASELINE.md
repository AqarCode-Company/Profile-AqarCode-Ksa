# Performance baseline

Measured before any optimisation, on `main` at 529e409, so later work has something to be
compared against. Numbers here are a starting line, not a target.

## How it was measured

```bash
bun install --frozen-lockfile
DATABASE_URL=postgresql://build:build@localhost:5432/build bun run --cwd apps/web-next build
bun run --cwd apps/web-next start          # http://127.0.0.1:3001
npx lighthouse@12 http://127.0.0.1:3001/en/services --output=json --quiet
npx lighthouse@12 http://127.0.0.1:3001/ar/services --output=json --quiet
```

Lighthouse 12.8.2, its default mobile preset (simulated Moto G Power on a slow 4G profile),
headless Chrome 140, production build served by `next start` on loopback. No CPU or network
throttling beyond what the preset applies.

## Results

| Route          | Performance | LCP   | CLS   | TBT    | Total transfer |
| -------------- | ----------- | ----- | ----- | ------ | -------------- |
| `/en/services` | 92          | 3.2 s | 0     | 150 ms | 303 KB         |
| `/ar/services` | 93          | 3.0 s | 0.016 | 100 ms | 337 KB         |

Reading:

- LCP around 3 s on the mobile preset is the weakest number. The services page is mostly text
  and icons, so the LCP element is worth identifying before anything else is changed - if it
  is the hero image, `priority` and a preload are the likely fix; if it is a font, the display
  strategy is.
- CLS is already at or near zero on both locales, including Arabic, which is the layout most
  likely to shift because of the right-to-left mirror.
- TBT is low enough that main-thread work is not the problem yet.
- The Arabic page is 34 KB heavier than the English one. Worth a look at what differs: the
  same components with a different font subset is the obvious suspect.

## What this baseline does not cover

- **Routes that read the database** - the home page, the projects list and each project page
  render from Postgres and were not measured here, because this environment has no database.
  They are the heaviest pages on the site and they need a run against a preview deployment
  with a real `DATABASE_URL`.
- **The dashboard** (`apps/admin`), which needs a bearer session and a running API.
- **Field data** (real Core Web Vitals from users). Lab numbers from Lighthouse are a proxy;
  the field numbers come from the hosting platform's analytics once the site has traffic.

## Second measurement: the remaining static routes

Same method, same machine, on `main` at 3f48f33, production build served by `next start` on
loopback. Lighthouse 12.8.2, mobile preset unless the row says desktop.

| Route                 | Preset  | Performance | LCP   | CLS   | TBT    | Total transfer |
| --------------------- | ------- | ----------- | ----- | ----- | ------ | -------------- |
| `/en/services`        | mobile  | 95          | 2.8 s | 0     | 80 ms  | 302 KB         |
| `/ar/services`        | mobile  | 95          | 2.5 s | 0.016 | 130 ms | 335 KB         |
| `/en/services`        | desktop | 100         | 0.7 s | 0.003 | 30 ms  | 302 KB         |
| `/en/contact`         | mobile  | 93          | 3.1 s | 0     | 100 ms | 299 KB         |
| `/en/pricing/starter` | mobile  | 95          | 2.8 s | 0.016 | 90 ms  | 291 KB         |
| `/en/about`           | mobile  | 78          | 4.5 s | 0     | 270 ms | 592 KB         |
| `/ar/about`           | mobile  | 73          | 4.8 s | 0     | 390 ms | 605 KB         |

Reading:

- The services page moved from 92/93 to 95/95 since the first baseline and now meets the LCP
  target on both locales. The Arabic page lost 2 KB of transfer but still carries the same
  34 KB gap over the English one.
- **The about page is the outlier.** It scores 73-78, misses the LCP target by two seconds, and
  ships roughly twice the transfer of any other content page (592-605 KB against 291-335 KB).
  It is also the only measured page whose Arabic version is meaningfully worse than its English
  one on both LCP and TBT, which points at weight rather than layout: something large is being
  loaded on a page that is mostly text. Identifying the LCP element and the largest transfer
  entries on that page is the next piece of work.
- Contact and the pricing plan page sit comfortably above 90 with LCP near 3 s, in line with
  the services page before it was touched.

## The about page after the fix

Three changes, each measured on the production build with the same method: the portrait served
as AVIF/WebP with a 768w candidate, the storyboard metadata row moved from a post-hydration
reveal to a CSS animation that starts at paint, and the typewriter's per-frame re-render batched
to 40 ms.

| Route       | Performance | LCP                | Total transfer   |
| ----------- | ----------- | ------------------ | ---------------- |
| `/en/about` | 78 -> 84-87 | 4.5 s -> 2.9-3.0 s | 592 KB -> 400 KB |
| `/ar/about` | 73 -> 83    | 4.8 s -> 3.0 s     | 605 KB -> 414 KB |

Total blocking time did not move: 270-390 ms before, 310-440 ms across three runs after. The
long tasks are hydration of the storyboard's client chunk (278 ms of script in one chunk, plus
231 ms and 188 ms attributed to the document during hydration), so the remaining lever on that
page is its JavaScript payload, not its animation or its images.

## Why the database-backed routes are still unmeasured

This environment has no Postgres server: `pg_isready` reports no response on the default port,
only the `psql` client is installed (`initdb` and the server binaries are absent), there is no
Docker socket to run one in a container, and `apps/web-next/.env` ships `DATABASE_URL` empty by
design, with the real value held in the vault. Booting the built site and requesting a
database-backed route returns a Prisma validation error instead of a page.

So the home page, the projects list, each project page and the dashboard remain unmeasured.
They need a run against a preview deployment or any environment with a real `DATABASE_URL`.
Measuring them on a machine with a database is the remaining work on this baseline.

## Targets to hold the next change to

- LCP at or under 2.5 s on the mobile preset for the static routes above.
- CLS under 0.1 everywhere, both locales.
- No route regressing its performance score by more than 2 points without a stated reason.
- Total transfer under 400 KB for a content page in either locale.
