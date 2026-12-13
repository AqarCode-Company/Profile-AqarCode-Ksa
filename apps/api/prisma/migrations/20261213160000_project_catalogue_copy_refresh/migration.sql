-- Refresh the copy and stack of the rows that still carry the seed defaults.
--
-- The seed only creates rows, so a project an admin edited in the dashboard keeps its
-- edited columns: every statement below matches on the exact default `summaryEn` that
-- was shipped, and does nothing once that text has changed. Text and array columns only,
-- so a running deployment reads the result without a schema or enum change.
--
-- New projects are not inserted here on purpose: they carry the newer category values
-- (HOTELS, TRAVEL, REAL_ESTATE, ACCESSORIES), and an older Prisma Client that is still
-- serving traffic cannot read them. Deploy the API first, then run the seed
-- (`pnpm --filter @ms-realestate/api db:seed`), which only creates the rows that are
-- missing. See docs/development/deployment.md.

-- Duset Hotels
UPDATE "Project" SET
  "summaryEn" = $copy$Duset Hotel Suites in Riyadh: 71 rooms with rates, amenities and direct booking, on a Vue site backed by a NestJS API and a staff dashboard.$copy$,
  "summaryAr" = $copy$أجنحة فندق دوسِت في الرياض: 71 غرفة بأسعار ومرافق وحجز مباشر، على موقع Vue وخلفه API بـNestJS ولوحة للموظفين.$copy$,
  "descriptionEn" = $copy$Duset Hotel Suites in Riyadh: 71 rooms with rates, amenities and direct booking, on a Vue site backed by a NestJS API and a staff dashboard.$copy$,
  "descriptionAr" = $copy$أجنحة فندق دوسِت في الرياض: 71 غرفة بأسعار ومرافق وحجز مباشر، على موقع Vue وخلفه API بـNestJS ولوحة للموظفين.$copy$,
  "stack" = ARRAY['Vue', 'NestJS', 'Prisma'],
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'duset-hotels'
  AND "summaryEn" = $copy$Vue storefront for Saudi hotel bookings — rooms, rates and a checkout that doesn't lose the guest halfway through.$copy$;

-- Stayro
UPDATE "Project" SET
  "summaryEn" = $copy$Stayro: Saudi stays search and booking across Makkah, Madinah, Jeddah, Riyadh and Dammam, with owner and business flows on a Next.js app over an Express API.$copy$,
  "summaryAr" = $copy$ستايرو: بحث وحجز إقامات سعودية في مكة والمدينة وجدة والرياض والدمام، بمسارات للملاك وللشركات على تطبيق Next.js فوق API بـExpress.$copy$,
  "descriptionEn" = $copy$Stayro: Saudi stays search and booking across Makkah, Madinah, Jeddah, Riyadh and Dammam, with owner and business flows on a Next.js app over an Express API.$copy$,
  "descriptionAr" = $copy$ستايرو: بحث وحجز إقامات سعودية في مكة والمدينة وجدة والرياض والدمام، بمسارات للملاك وللشركات على تطبيق Next.js فوق API بـExpress.$copy$,
  "stack" = ARRAY['Next.js', 'Express', 'Supabase'],
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'stayro'
  AND "summaryEn" = $copy$Next.js booking platform connecting guests, property owners and hosts across B2C and B2B flows.$copy$;

-- Dahab Hostel
UPDATE "Project" SET
  "summaryEn" = $copy$Dahab Hostel in downtown Cairo: rooms, tours and a city guide, with a Next.js site, an ASP.NET API and a staff dashboard.$copy$,
  "summaryAr" = $copy$دهب هوستل في وسط القاهرة: غرف وجولات ودليل مدينة، بموقع Next.js وAPI بـASP.NET ولوحة للموظفين.$copy$,
  "descriptionEn" = $copy$Dahab Hostel in downtown Cairo: rooms, tours and a city guide, with a Next.js site, an ASP.NET API and a staff dashboard.$copy$,
  "descriptionAr" = $copy$دهب هوستل في وسط القاهرة: غرف وجولات ودليل مدينة، بموقع Next.js وAPI بـASP.NET ولوحة للموظفين.$copy$,
  "stack" = ARRAY['Next.js', 'ASP.NET Core', 'PostgreSQL'],
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'dahab-hostel'
  AND "summaryEn" = $copy$Next.js, Express, PostgreSQL and Prisma: hostel reservations in Egypt, from room availability to confirmation.$copy$;

-- New Cetris
UPDATE "Project" SET
  "summaryEn" = $copy$New Cetris: an Arabic-first product site for the El-Gioushy cleaning range, built as a frontend MVP with a demo content editor.$copy$,
  "summaryAr" = $copy$نيو سيتريس: موقع منتجات عربي أولًا لمجموعة الجيوشي للمنظفات، مبني كنسخة أولية للواجهة بمحرر محتوى تجريبي.$copy$,
  "descriptionEn" = $copy$New Cetris: an Arabic-first product site for the El-Gioushy cleaning range, built as a frontend MVP with a demo content editor.$copy$,
  "descriptionAr" = $copy$نيو سيتريس: موقع منتجات عربي أولًا لمجموعة الجيوشي للمنظفات، مبني كنسخة أولية للواجهة بمحرر محتوى تجريبي.$copy$,
  "stack" = ARRAY['Next.js', 'Tailwind CSS'],
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'new-cetris'
  AND "summaryEn" = $copy$Cleaning services with a Next.js customer journey and an Angular operations console behind it.$copy$;

-- Al Marsa Yacht copy and stack
UPDATE "Project" SET
  "summaryEn" = $copy$Al Marsa: a Gulf vessel-charter lookbook with a verified fleet, licensed captains and clear pricing, pointing to booking in the Al Marsa app.$copy$,
  "summaryAr" = $copy$المرسى: لوك بوك لتأجير اليخوت في الخليج بأسطول موثّق وقباطنة مرخّصين وأسعار واضحة، والحجز عبر تطبيق المرسى.$copy$,
  "descriptionEn" = $copy$Al Marsa: a Gulf vessel-charter lookbook with a verified fleet, licensed captains and clear pricing, pointing to booking in the Al Marsa app.$copy$,
  "descriptionAr" = $copy$المرسى: لوك بوك لتأجير اليخوت في الخليج بأسطول موثّق وقباطنة مرخّصين وأسعار واضحة، والحجز عبر تطبيق المرسى.$copy$,
  "stack" = ARRAY['Angular', 'Tailwind CSS'],
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'almarsa-yacht'
  AND "summaryEn" = $copy$Yacht booking with a focused enquiry-to-reservation flow.$copy$;

-- Al Marsa Yacht: the user placed it under services. SERVICES exists in the enum from the
-- first migration, so every deployment that is already running can read this value.
UPDATE "Project" SET
  "category" = 'SERVICES',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'almarsa-yacht'
  AND "category" = 'HOSPITALITY';
