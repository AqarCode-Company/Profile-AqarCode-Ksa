export const seedCopy = {
  "duset-hotels": {
    title: "Duset Hotels",
    summary:
      "Duset Hotel Suites in Riyadh: 71 rooms with rates, amenities and direct booking, on a Vue site backed by a NestJS API and a staff dashboard.",
    description:
      "A monorepo behind the Riyadh hotel: the guest site is Vue 3 on Vite with Vue Router and vue-i18n, and the API is NestJS over Prisma and PostgreSQL with JWT auth and a Swagger spec at /docs. Rooms, bookings, guests and auth users share one set of TypeScript contracts in packages/shared, so the site, the API and the Angular staff dashboard cannot drift apart.",
  },
  stayro: {
    title: "Stayro",
    summary:
      "Stayro: Saudi stays search and booking across Makkah, Madinah, Jeddah, Riyadh and Dammam, with owner and business flows on a Next.js app over an Express API.",
    description:
      "Two apps in one repo: a Next.js App Router guest site that is Arabic-first RTL with English beside it, using Radix primitives, next-themes and Supabase, and an Express API that owns hotels, availability and bookings over Drizzle and PostgreSQL with Zod validation, JWT sessions and rate limiting. Booking confirmations are simulated in this build rather than taken through a payment provider.",
  },
  "dahab-hostel": {
    title: "Dahab Hostel",
    summary:
      "Dahab Hostel in downtown Cairo: rooms, tours and a city guide, with a Next.js site, an ASP.NET API and a staff dashboard.",
    description:
      "A Next.js 15 guest site for the hostel, with rooms, tours, a city guide and the booking path, in front of an ASP.NET Core API on .NET 10 against Supabase Postgres 17. The staff dashboard is its own app in the same repo, and CI runs the three together so the public site and the desk that answers it ship as one.",
  },
  "vingo-roll": {
    title: "Vingo Roll",
    summary:
      "Vingo Roll Studio in Cairo: made-to-measure curtains, roller shades, roman blinds and motorized window treatments, with a shop, a style finder and guides. Made to measure since 1998.",
    description:
      "Under the storefront: a Next.js 15 App Router site with a cart, a three-step checkout, customer accounts, wishlists and reviews, over an ASP.NET Core 9 API on EF Core and PostgreSQL with ASP.NET Identity and JWT sessions. An admin desk behind the same API runs the catalogue (products, collections, colours, materials, sizes, rooms, inspiration) plus orders, leads, subscribers and vendor applications. Payment is the one simulated step: checkout records the order and says no card is charged, so nothing is bought with money on this build.",
  },
  "new-cetris": {
    title: "New Cetris",
    summary:
      "New Cetris: an Arabic-first product site for the El-Gioushy cleaning range, built as a frontend MVP with a demo content editor.",
    description:
      "An Arabic-first Next.js App Router site for the El-Gioushy multi-purpose cleaner: product pages, how to use it, offers and FAQs, all in one page flow. The content editor at /admin writes to that browser's localStorage only, and the backend was deferred, so the preserved ASP.NET Core project is not part of this build and the ordering route is the WhatsApp number on the page.",
  },
  "almarsa-yacht": {
    title: "Al Marsa Yacht",
    summary:
      "Al Marsa: a Gulf vessel-charter lookbook with a verified fleet, licensed captains and clear pricing, pointing to booking in the Al Marsa app.",
    description:
      "An Angular 22 lookbook with Tailwind for the charter side of Al Marsa: the fleet with verified yachts and licensed captains, charter terms and pricing, and the route into booking inside the Al Marsa app. It is a presentation build, so the booking flow itself lives in the app rather than here.",
  },
  "italia-hotel-cairo": {
    title: "Italia Hotel Cairo",
    summary:
      "Italia Hotel in downtown Cairo: rooms, photos and direct booking on a bilingual site built with TanStack Start and Supabase.",
    description:
      "A bilingual site for the boutique hotel on Shampolion Street: room categories with nightly rates, photos and amenities, a booking request that reaches the desk over WhatsApp, the guest rating and the location. Both locales are served from the same TanStack Start build on Vite, with Arabic as the default and English beside it.",
  },
  "al-goroob-tourism": {
    title: "Al Goroob Tourism",
    summary:
      "Al Goroob Tourism in Sharjah: flights, hotels, visas, cruises and packages, with a tracked inquiry form and an admin console.",
    description:
      "A bilingual agency site with an admin console behind it: React 19 and Vite 8 on the front, Tailwind 4 for the styling, and an Express server that serves three live-data endpoints and the built app in production. Records live in Firestore and staff sign in with Google, so an inquiry lands in the console with its status instead of sitting in an inbox.",
  },
  "adnan-tours": {
    title: "Adnan Tours",
    summary:
      "Adnan Tours in Maadi, Cairo: hotels, flights, visas, car rental and travel programmes, with an ASP.NET API behind the Next.js site.",
    description:
      "A pnpm monorepo for the Cairo operator: the public bilingual site, an operations dashboard for the desk, and an API on .NET 10, with the integration and deployment runbooks kept in docs next to the code. The three run as one workspace, so a change to a travel rule reaches the site and the dashboard in the same commit.",
  },
  awzan: {
    title: "AWZAN",
    summary:
      "AWZAN: a UAE property catalogue for Abu Dhabi and Dubai with developer and location pages. Preview build — listings are examples and online inquiries are disabled.",
    description:
      "A catalogue preview rather than a marketplace: properties, locations, developers and advisory pages rendered from a local TypeScript data file, with React Router handling the sections and an Express 4 server for the API shell. Search indexing is off and the inquiry forms collect and store nothing, so the build shows the shape of the product without creating a lead.",
  },
  egyproperty: {
    title: "Egy Property",
    summary:
      "Egy Property: bilingual storefront for villas, penthouses and coastal homes in New Cairo, Sheikh Zayed and the North Coast, with an admin catalogue over a .NET API.",
    description:
      "Three apps over one set of shared packages: a Next.js 15 App Router storefront with server rendering and /en and /ar routes, a separate Next.js console for inventory, CRM, RBAC and analytics, and an ASP.NET Core 8 API over EF Core and PostgreSQL. Types, Zod schemas, design tokens and the typed API client are packages, so the storefront and the console read the same contract.",
  },
  "marseilia-group": {
    title: "Marseilia Group",
    summary:
      "Marseilia Group: 25 years of Egyptian real estate, with projects, investor relations and a property request flow on an Angular site over a .NET API.",
    description:
      "One .NET 10 Clean Architecture API and one SQL Server schema behind two Angular 22 apps: a server-rendered public portal with search and filters, projects, news and a branch directory, and a CRM workspace with today's follow-ups, a property and media editor, price history and a lead pipeline. Sessions keep a JWT in memory with an httpOnly refresh cookie, and public inquiries are idempotent and written to an audit log.",
  },
  gammbaz: {
    title: "GAMMBAZ",
    summary:
      "GAMMBAZ: hand-poured candles and engraved Egyptian pottery from Cairo. Storefront preview — collections and story pages, with checkout and forms disabled.",
    description:
      "A storefront preview of the candle and home-fragrance catalogue: React with Vite and Tailwind, Zustand for cart state, Express for the API shell, and Firebase wired for the data layer but never deployed. It takes no orders, processes no payment and stores no sign-up, so it shows the catalogue and the flow rather than a working checkout.",
  },
  "beit-el-saad": {
    title: "Beit El Saad",
    summary:
      "Beit El Saad: hand-blown Egyptian glass and brass lighting from Old Cairo, with collections, bespoke commissions and a trade page.",
    description:
      "A digital flagship for the lighting studio: React 19 and Vite on Cloudflare Pages, with Pages Functions as the API and D1 holding orders, stock and studio requests. Three.js carries the blown-glass product views, and bespoke commissions and trade inquiries are handled in the same workspace instead of over email.",
  },
  sal7lyy: {
    title: "Sal7lyy",
    summary:
      "Sal7lyy: vetted home and facility maintenance in Upper Egypt, with fixed central pricing, free inspection and a 30-day warranty.",
    description:
      "A maintenance marketplace with three sides in one repo: the customer booking a visit, the vetted technician taking the job, and the operations team dispatching it. React 19 on Vite for the apps, Express 4 with SQLite for the API, Google Maps for location, and a socket channel so a job's state reaches both sides as it changes.",
  },
  stepinside: {
    title: "StepInside",
    summary:
      "StepInside: a 3D and AR showroom that turns product catalogues and floor plans into interactive scenes. Working prototype with demo data.",
    description:
      "A working prototype for interactive 3D product views and WebAR: React 19 with Three.js and WebGL, capability detection for AR on the device, and an Express API on Bun validated with Zod. Persistence goes through Prisma to PostgreSQL whenever DATABASE_URL is set, with a JSON file kept only as a local fallback, and the console runs server-side sessions with seven roles and twelve permissions.",
  },
};
