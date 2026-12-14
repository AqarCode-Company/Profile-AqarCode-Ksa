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

## Targets to hold the next change to

- LCP at or under 2.5 s on the mobile preset for the static routes above.
- CLS under 0.1 everywhere, both locales.
- No route regressing its performance score by more than 2 points without a stated reason.
- Total transfer under 400 KB for a content page in either locale.
