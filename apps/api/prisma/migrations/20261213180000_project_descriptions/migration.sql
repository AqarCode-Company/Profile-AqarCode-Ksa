-- Backfill every project's description with copy written from that project's repository.
--
-- The seed shipped descriptionEn/descriptionAr equal to the summary, so the detail page
-- (which only shows a description when it differs from the summary) had nothing extra to
-- render. Each statement below fires only while both description columns still equal their
-- summaries, so a row someone edited in the dashboard keeps its own copy.
--
-- Text columns only, so a deployment that is already serving traffic reads the result
-- without a schema or enum change. The seed itself is updated in the same change for
-- databases that are built from scratch.


UPDATE "Project" SET
  "descriptionEn" = $copy$A monorepo behind the Riyadh hotel: the guest site is Vue 3 on Vite with Vue Router and vue-i18n, and the API is NestJS over Prisma and PostgreSQL with JWT auth and a Swagger spec at /docs. Rooms, bookings, guests and auth users share one set of TypeScript contracts in packages/shared, so the site, the API and the Angular staff dashboard cannot drift apart.$copy$,
  "descriptionAr" = $copy$مونوريبو خلف فندق الرياض: موقع الضيوف بـVue 3 على Vite مع Vue Router وvue-i18n، والـAPI بـNestJS فوق Prisma وPostgreSQL بمصادقة JWT ومواصفة Swagger على /docs. الغرف والحجوزات والضيوف والمستخدمون يتشاركون عقود TypeScript واحدة في packages/shared، فالموقع والـAPI ولوحة الموظفين بـAngular لا تفترق.$copy$
WHERE "slug" = 'duset-hotels'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

UPDATE "Project" SET
  "descriptionEn" = $copy$Two apps in one repo: a Next.js App Router guest site that is Arabic-first RTL with English beside it, using Radix primitives, next-themes and Supabase, and an Express API that owns hotels, availability and bookings over Drizzle and PostgreSQL with Zod validation, JWT sessions and rate limiting. Booking confirmations are simulated in this build rather than taken through a payment provider.$copy$,
  "descriptionAr" = $copy$تطبيقان في مستودع واحد: موقع ضيوف بـNext.js App Router عربي أولًا باتجاه RTL مع الإنجليزية إلى جانبه، يستخدم مكوّنات Radix وnext-themes وSupabase، وAPI بـExpress يملك الفنادق والتوافر والحجوزات فوق Drizzle وPostgreSQL مع تحقق Zod وجلسات JWT وتحديد لمعدل الطلبات. تأكيدات الحجز محاكاة في هذا الإصدار وليست عبر مزوّد دفع.$copy$
WHERE "slug" = 'stayro'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

UPDATE "Project" SET
  "descriptionEn" = $copy$A Next.js 15 guest site for the hostel, with rooms, tours, a city guide and the booking path, in front of an ASP.NET Core API on .NET 10 against Supabase Postgres 17. The staff dashboard is its own app in the same repo, and CI runs the three together so the public site and the desk that answers it ship as one.$copy$,
  "descriptionAr" = $copy$موقع ضيوف بـNext.js 15 للهوستل، فيه الغرف والجولات ودليل المدينة ومسار الحجز، أمام API بـASP.NET Core على .NET 10 فوق Supabase Postgres 17. لوحة الموظفين تطبيق مستقل في نفس المستودع، وCI يشغّل الثلاثة معًا، فالموقع العام والمكتب الذي يرد عليه يُنشران كوحدة واحدة.$copy$
WHERE "slug" = 'dahab-hostel'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

-- Vingo Roll: the summary described a furniture marketplace; the site is a made-to-measure
-- curtain studio, so the summary is corrected here too, matched on the text it replaced.
UPDATE "Project" SET
  "summaryEn" = $copy$Vingo Roll Studio in Cairo: made-to-measure curtains, roller shades, roman blinds and motorized window treatments, with a shop, a style finder and guides. Made to measure since 1998.$copy$,
  "summaryAr" = $copy$فينغو رول ستوديو في القاهرة: ستائر مفصّلة على المقاس ورولات وستائر رومانية وستائر بمحرك، مع متجر وأداة لاختيار الستايل وأدلة. يفصّل على المقاس منذ 1998.$copy$,
  "descriptionEn" = $copy$The site sells window treatments cut to the customer's own windows rather than stock: four product families, a style finder that narrows the choice, a page per treatment, a shop section, and services for measuring and installation. Free swatches and a design consultation are the entry point, and a guides section answers the questions people ask before ordering. Built as a Next.js app served from Vercel.$copy$,
  "descriptionAr" = $copy$الموقع يبيع معالجات نوافذ مقصوصة على نوافذ العميل لا مخزونًا جاهزًا: أربع عائلات منتجات، وأداة اختيار تضيّق الستايل، وصفحة لكل نوع، وقسم متجر، وخدمات للقياس والتركيب. المدخل عيّنات مجانية واستشارة تصميم، وقسم أدلة يجيب عن الأسئلة التي تُطرح قبل الطلب. مبني كتطبيق Next.js يعمل على Vercel.$copy$
WHERE "slug" = 'vingo-roll'
  AND "summaryEn" = $copy$Furniture marketplace — Next.js storefront, ASP.NET API, PostgreSQL catalogue and a complete order flow.$copy$
  AND "summaryAr" = $copy$سوق أثاث: واجهة Next.js، API بـASP.NET، كتالوج PostgreSQL ومسار طلب كامل.$copy$;

UPDATE "Project" SET
  "descriptionEn" = $copy$An Arabic-first Next.js App Router site for the El-Gioushy multi-purpose cleaner: product pages, how to use it, offers and FAQs, all in one page flow. The content editor at /admin writes to that browser's localStorage only, and the backend was deferred, so the preserved ASP.NET Core project is not part of this build and the ordering route is the WhatsApp number on the page.$copy$,
  "descriptionAr" = $copy$موقع عربي أولًا بـNext.js App Router لمنظف الجيوشي متعدد الاستخدامات: صفحات المنتج وطريقة الاستخدام والعروض والأسئلة الشائعة في مسار صفحة واحد. محرر المحتوى على /admin يكتب في localStorage في المتصفح فقط، والـbackend مؤجّل، فمشروع ASP.NET Core المحفوظ ليس جزءًا من هذا الإصدار ومسار الطلب هو رقم واتساب الموجود في الصفحة.$copy$
WHERE "slug" = 'new-cetris'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

UPDATE "Project" SET
  "descriptionEn" = $copy$An Angular 22 lookbook with Tailwind for the charter side of Al Marsa: the fleet with verified yachts and licensed captains, charter terms and pricing, and the route into booking inside the Al Marsa app. It is a presentation build, so the booking flow itself lives in the app rather than here.$copy$,
  "descriptionAr" = $copy$لوك بوك بـAngular 22 وTailwind لجانب التأجير في المرسى: الأسطول بيخوت موثّقة وقباطنة مرخّصين وشروط التأجير والأسعار، والمسار إلى الحجز داخل تطبيق المرسى. الإصدار للعرض، فتدفّق الحجز نفسه في التطبيق لا هنا.$copy$
WHERE "slug" = 'almarsa-yacht'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

UPDATE "Project" SET
  "descriptionEn" = $copy$A bilingual site for the boutique hotel on Shampolion Street: room categories with nightly rates, photos and amenities, a booking request that reaches the desk over WhatsApp, the guest rating and the location. Both locales are served from the same TanStack Start build on Vite, with Arabic as the default and English beside it.$copy$,
  "descriptionAr" = $copy$موقع ثنائي اللغة للفندق البوتيك في شارع شامبليون: فئات الغرف بأسعار الليلة والصور والمرافق، وطلب حجز يصل إلى المكتب عبر واتساب، وتقييم النزلاء والموقع. اللغتان تُخدمان من نفس بناء TanStack Start على Vite، والعربية هي الافتراضية والإنجليزية إلى جانبها.$copy$
WHERE "slug" = 'italia-hotel-cairo'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

UPDATE "Project" SET
  "descriptionEn" = $copy$A bilingual agency site with an admin console behind it: React 19 and Vite 8 on the front, Tailwind 4 for the styling, and an Express server that serves three live-data endpoints and the built app in production. Records live in Firestore and staff sign in with Google, so an inquiry lands in the console with its status instead of sitting in an inbox.$copy$,
  "descriptionAr" = $copy$موقع وكالة ثنائي اللغة وخلفه كونسول إدارة: React 19 وVite 8 في الواجهة، وTailwind 4 للتنسيق، وسيرفر Express يقدّم ثلاث نقاط بيانات حيّة والتطبيق المبني في الإنتاج. السجلات في Firestore ودخول الموظفين بحساب جوجل، فالاستفسار يصل إلى الكونسول بحالته لا إلى صندوق بريد.$copy$
WHERE "slug" = 'al-goroob-tourism'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

UPDATE "Project" SET
  "descriptionEn" = $copy$A pnpm monorepo for the Cairo operator: the public bilingual site, an operations dashboard for the desk, and an API on .NET 10, with the integration and deployment runbooks kept in docs next to the code. The three run as one workspace, so a change to a travel rule reaches the site and the dashboard in the same commit.$copy$,
  "descriptionAr" = $copy$مونوريبو pnpm للشركة في القاهرة: الموقع العام ثنائي اللغة، ولوحة تشغيل للمكتب، وAPI على .NET 10، وأدلة التكامل والنشر في مجلد docs بجوار الكود. الثلاثة يعملون كمساحة واحدة، فتعديل قاعدة سفر يصل للموقع واللوحة في نفس الـcommit.$copy$
WHERE "slug" = 'adnan-tours'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

UPDATE "Project" SET
  "descriptionEn" = $copy$A catalogue preview rather than a marketplace: properties, locations, developers and advisory pages rendered from a local TypeScript data file, with React Router handling the sections and an Express 4 server for the API shell. Search indexing is off and the inquiry forms collect and store nothing, so the build shows the shape of the product without creating a lead.$copy$,
  "descriptionAr" = $copy$معاينة كتالوج لا سوق: صفحات العقارات والمواقع والمطوّرين والاستشارات تُعرض من ملف بيانات TypeScript محلي، مع React Router للأقسام وسيرفر Express 4 لهيكل الـAPI. الفهرسة في محركات البحث مغلقة ونماذج الاستفسار لا تجمع شيئًا ولا تخزّنه، فالنسخة تُظهر شكل المنتج دون إنشاء عميل محتمل.$copy$
WHERE "slug" = 'awzan'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

UPDATE "Project" SET
  "descriptionEn" = $copy$Three apps over one set of shared packages: a Next.js 15 App Router storefront with server rendering and /en and /ar routes, a separate Next.js console for inventory, CRM, RBAC and analytics, and an ASP.NET Core 8 API over EF Core and PostgreSQL. Types, Zod schemas, design tokens and the typed API client are packages, so the storefront and the console read the same contract.$copy$,
  "descriptionAr" = $copy$ثلاثة تطبيقات فوق حزم مشتركة واحدة: واجهة Next.js 15 App Router بعرض من السيرفر ومساري /en و/ar، وكونسول مستقل بـNext.js للمخزون وإدارة العملاء والصلاحيات والتحليلات، وAPI بـASP.NET Core 8 فوق EF Core وPostgreSQL. الأنواع ومخططات Zod ورموز التصميم وعميل الـAPI حزم مشتركة، فالواجهة والكونسول يقرآن نفس العقد.$copy$
WHERE "slug" = 'egyproperty'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

UPDATE "Project" SET
  "descriptionEn" = $copy$One .NET 10 Clean Architecture API and one SQL Server schema behind two Angular 22 apps: a server-rendered public portal with search and filters, projects, news and a branch directory, and a CRM workspace with today's follow-ups, a property and media editor, price history and a lead pipeline. Sessions keep a JWT in memory with an httpOnly refresh cookie, and public inquiries are idempotent and written to an audit log.$copy$,
  "descriptionAr" = $copy$API واحدة بـ.NET 10 على Clean Architecture ومخطط SQL Server واحد خلف تطبيقَي Angular 22: بوابة عامة بعرض من السيرفر فيها بحث وفلاتر ومشروعات وأخبار ودليل فروع، ومساحة CRM فيها متابعات اليوم ومحرر عقارات ووسائط وسجل أسعار ومسار للعملاء المحتملين. الجلسات تحفظ JWT في الذاكرة مع كوكي تحديث httpOnly، والاستفسارات العامة آمنة التكرار وتُكتب في سجل تدقيق.$copy$
WHERE "slug" = 'marseilia-group'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

UPDATE "Project" SET
  "descriptionEn" = $copy$A storefront preview of the candle and home-fragrance catalogue: React with Vite and Tailwind, Zustand for cart state, Express for the API shell, and Firebase wired for the data layer but never deployed. It takes no orders, processes no payment and stores no sign-up, so it shows the catalogue and the flow rather than a working checkout.$copy$,
  "descriptionAr" = $copy$معاينة متجر لكتالوج الشموع وعطور المنزل: React مع Vite وTailwind، وZustand لحالة السلة، وExpress لهيكل الـAPI، وFirebase موصول لطبقة البيانات لكنه لم يُنشر. لا يستقبل طلبات ولا يعالج دفعًا ولا يخزّن اشتراكًا، فهو يعرض الكتالوج ومساره لا دفعة تشغيل فعلية.$copy$
WHERE "slug" = 'gammbaz'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

UPDATE "Project" SET
  "descriptionEn" = $copy$A digital flagship for the lighting studio: React 19 and Vite on Cloudflare Pages, with Pages Functions as the API and D1 holding orders, stock and studio requests. Three.js carries the blown-glass product views, and bespoke commissions and trade inquiries are handled in the same workspace instead of over email.$copy$,
  "descriptionAr" = $copy$واجهة رقمية لاستوديو الإضاءة: React 19 وVite على Cloudflare Pages، مع Pages Functions كـAPI وD1 لحفظ الطلبات والمخزون وطلبات الاستوديو. Three.js تعرض قطع الزجاج المنفوخ، وطلبات التصميم الخاص والتجّار تُدار في نفس المساحة بدل البريد.$copy$
WHERE "slug" = 'beit-el-saad'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

UPDATE "Project" SET
  "descriptionEn" = $copy$A maintenance marketplace with three sides in one repo: the customer booking a visit, the vetted technician taking the job, and the operations team dispatching it. React 19 on Vite for the apps, Express 4 with SQLite for the API, Google Maps for location, and a socket channel so a job's state reaches both sides as it changes.$copy$,
  "descriptionAr" = $copy$سوق صيانة بثلاثة أطراف في مستودع واحد: عميل يحجز زيارة، وفنّي موثّق يستلم الشغل، وفريق تشغيل يوزّعه. React 19 على Vite للتطبيقات، وExpress 4 مع SQLite للـAPI، وخرائط جوجل للموقع، وقناة WebSocket توصل حالة الطلب للطرفين لحظة تغيّرها.$copy$
WHERE "slug" = 'sal7lyy'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";

UPDATE "Project" SET
  "descriptionEn" = $copy$A working prototype for interactive 3D product views and WebAR: React 19 with Three.js and WebGL, capability detection for AR on the device, and an Express API on Bun validated with Zod. Persistence goes through Prisma to PostgreSQL whenever DATABASE_URL is set, with a JSON file kept only as a local fallback, and the console runs server-side sessions with seven roles and twelve permissions.$copy$,
  "descriptionAr" = $copy$نموذج تجريبي لعرض المنتجات ثلاثي الأبعاد وWebAR: React 19 مع Three.js وWebGL، وكشف قدرات الواقع المعزّز على الجهاز، وAPI بـExpress على Bun مع تحقق Zod. التخزين عبر Prisma إلى PostgreSQL عند ضبط DATABASE_URL، وملف JSON للاستخدام المحلي فقط، ولوحة الإدارة بجلسات على السيرفر وسبعة أدوار واثنتي عشرة صلاحية.$copy$
WHERE "slug" = 'stepinside'
  AND "descriptionEn" = "summaryEn"
  AND "descriptionAr" = "summaryAr";
