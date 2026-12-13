-- Refresh the Vingo Roll description now that its repository is known.
--
-- The copy shipped by 20261213180000_project_descriptions said only that the project is a
-- Next.js app on Vercel. Its repository (we3ds-solution/Marketplace-Vingo-Roll-Eg-Full) shows
-- an ASP.NET Core 9 API on EF Core and PostgreSQL behind the storefront, with cart, checkout,
-- accounts and an admin desk. This statement fires only while the row still carries the text
-- that migration wrote, so a project edited in the dashboard keeps its own copy.

UPDATE "Project" SET
  "descriptionEn" = $copy$Under the storefront: a Next.js 15 App Router site with a cart, a three-step checkout, customer accounts, wishlists and reviews, over an ASP.NET Core 9 API on EF Core and PostgreSQL with ASP.NET Identity and JWT sessions. An admin desk behind the same API runs the catalogue (products, collections, colours, materials, sizes, rooms, inspiration) plus orders, leads, subscribers and vendor applications. Payment is the one simulated step: checkout records the order and says no card is charged, so nothing is bought with money on this build.$copy$,
  "descriptionAr" = $copy$تحت الواجهة: موقع Next.js 15 على App Router فيه سلة ودفع من ثلاث خطوات وحسابات عملاء وقوائم رغبات وتقييمات، أمام API بـASP.NET Core 9 على EF Core وPostgreSQL مع ASP.NET Identity وجلسات JWT. وخلف نفس الـAPI لوحة إدارة تدير الكتالوج: المنتجات والتشكيلات والألوان والخامات والمقاسات والغرف والإلهام، إضافة إلى الطلبات والعملاء المحتملين والمشتركين وطلبات التجّار. الدفع هو الخطوة المحاكاة الوحيدة: الدفع يسجّل الطلب ويقول إن لا بطاقة تُخصم، فلا شيء يُشترى بمال في هذا الإصدار.$copy$
WHERE "slug" = 'vingo-roll'
  AND "descriptionEn" = $copy$The site sells window treatments cut to the customer's own windows rather than stock: four product families, a style finder that narrows the choice, a page per treatment, a shop section, and services for measuring and installation. Free swatches and a design consultation are the entry point, and a guides section answers the questions people ask before ordering. Built as a Next.js app served from Vercel.$copy$
  AND "descriptionAr" = $copy$الموقع يبيع معالجات نوافذ مقصوصة على نوافذ العميل لا مخزونًا جاهزًا: أربع عائلات منتجات، وأداة اختيار تضيّق الستايل، وصفحة لكل نوع، وقسم متجر، وخدمات للقياس والتركيب. المدخل عيّنات مجانية واستشارة تصميم، وقسم أدلة يجيب عن الأسئلة التي تُطرح قبل الطلب. مبني كتطبيق Next.js يعمل على Vercel.$copy$;
