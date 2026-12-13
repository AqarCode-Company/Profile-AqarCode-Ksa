/**
 * The parts of every catalogue entry: what each project is made of, and which entries it
 * pairs with.
 *
 * Every component was read from the project's own repository - the package.json
 * workspaces, the README's structure table, the .csproj, or the migration folder - and
 * never inferred from the catalogue copy. Italia Hotel Cairo is the one exception: its
 * repository is private and did not resolve through the tool this agent reads with, so its
 * rows come from the reading done by the agent that could open it.
 *
 * Safe to run again: a project that already has components is skipped, so an edit made in
 * the dashboard always wins, and the relations are upserted.
 *
 * Run with `bun prisma/seed-parts.ts` after the migration.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface ComponentSeed {
  readonly nameAr: string;
  readonly nameEn: string;
  readonly descriptionAr: string;
  readonly descriptionEn: string;
  readonly tech: string | null;
}

const components: Record<string, readonly ComponentSeed[]> = {
  "duset-hotels": [
    {
      nameAr: "واجهة الضيف",
      nameEn: "Guest site",
      descriptionAr: "موقع الحجز للضيف: الغرف والأسعار والمرافق والحجز المباشر.",
      descriptionEn: "The guest booking site: rooms, rates, amenities and direct booking.",
      tech: "Vue 3",
    },
    {
      nameAr: "الـAPI",
      nameEn: "API",
      descriptionAr: "خدمة NestJS على Prisma وPostgreSQL، وتوثيق Swagger على /docs.",
      descriptionEn: "NestJS service on Prisma and PostgreSQL, with a Swagger spec at /docs.",
      tech: "NestJS",
    },
    {
      nameAr: "لوحة التحكم",
      nameEn: "Dashboard",
      descriptionAr: "لوحة الفريق لإدارة الغرف والحجوزات.",
      descriptionEn: "The staff dashboard for rooms and bookings.",
      tech: "Angular",
    },
    {
      nameAr: "العقود المشتركة",
      nameEn: "Shared contracts",
      descriptionAr: "أنواع مشتركة بين الموقع والـAPI واللوحة، فما تختلفش نسخة عن نسخة.",
      descriptionEn: "TypeScript contracts shared by the site, the API and the dashboard.",
      tech: "TypeScript",
    },
  ],
  stayro: [
    {
      nameAr: "واجهة الضيف",
      nameEn: "Guest site",
      descriptionAr: "موقع الحجز: البحث عن إقامة في السعودية وحجزها.",
      descriptionEn: "The booking site: searching and booking stays in Saudi Arabia.",
      tech: "Next.js",
    },
    {
      nameAr: "الـAPI",
      nameEn: "API",
      descriptionAr: "خدمة Express على Drizzle وSupabase للفنادق والتوفر والحجوزات.",
      descriptionEn:
        "Express service on Drizzle and Supabase for hotels, availability and bookings.",
      tech: "Express",
    },
    {
      nameAr: "العقود المشتركة",
      nameEn: "Shared contracts",
      descriptionAr: "أنواع مشتركة بين الواجهة والـAPI.",
      descriptionEn: "Shared types between the site and the API.",
      tech: "TypeScript",
    },
  ],
  "dahab-hostel": [
    {
      nameAr: "الموقع العام",
      nameEn: "Public site",
      descriptionAr: "موقع الحجز بأربع لغات: الغرف والرحلات ودليل المدينة.",
      descriptionEn: "The four-locale booking site: rooms, tours and the city guide.",
      tech: "Next.js",
    },
    {
      nameAr: "الـAPI",
      nameEn: "API",
      descriptionAr: "خدمة ASP.NET Core على EF Core وPostgreSQL.",
      descriptionEn: "ASP.NET Core service over EF Core and PostgreSQL.",
      tech: "ASP.NET Core",
    },
    {
      nameAr: "لوحة الاستقبال",
      nameEn: "Staff dashboard",
      descriptionAr: "لوحة الفريق اللي بترد على الحجوزات.",
      descriptionEn: "The staff dashboard that answers the bookings.",
      tech: "Angular",
    },
  ],
  "vingo-roll": [
    {
      nameAr: "المتجر",
      nameEn: "Storefront",
      descriptionAr:
        "متجر Next.js بالسلة وخطوات الدفع التلاتة وحسابات العملاء والمفضلة والتقييمات.",
      descriptionEn:
        "The Next.js storefront: cart, the three-step checkout, customer accounts, wishlists and reviews.",
      tech: "Next.js",
    },
    {
      nameAr: "الـAPI",
      nameEn: "API",
      descriptionAr:
        "خدمة ASP.NET Core بمعمارية نظيفة على EF Core وPostgreSQL، وفيها لوحة الإدارة وراها بنفس الـAPI.",
      descriptionEn:
        "ASP.NET Core Clean Architecture API over EF Core and PostgreSQL, with the admin desk behind the same API.",
      tech: "ASP.NET Core",
    },
  ],
  "new-cetris": [
    {
      nameAr: "الموقع",
      nameEn: "Site",
      descriptionAr: "موقع المنتج بالعربي: صفحات المنتج وطريقة الاستخدام والعروض والأسئلة.",
      descriptionEn:
        "The Arabic-first product site: product pages, how to use it, offers and FAQs.",
      tech: "Next.js",
    },
    {
      nameAr: "محرر المحتوى التجريبي",
      nameEn: "Demo content editor",
      descriptionAr:
        "محرر على /admin بيحفظ في متصفح الزائر بس. مفيش باك إند في النسخة دي، وده مكتوب في الريبو نفسه.",
      descriptionEn:
        "An /admin editor that writes to the browser's localStorage only. No backend in this build, as the repository states.",
      tech: "localStorage",
    },
  ],
  "almarsa-yacht": [
    {
      nameAr: "واجهة العرض",
      nameEn: "Lookbook",
      descriptionAr: "واجهة الأسطول والكباتن والاشتراطات والأسعار، والحجز بيتم في تطبيق المرسى.",
      descriptionEn:
        "The fleet, captains, charter terms and pricing. Booking itself happens in the Al Marsa app.",
      tech: "Angular",
    },
  ],
  "italia-hotel-cairo": [
    {
      nameAr: "الموقع العام",
      nameEn: "Public site",
      descriptionAr:
        "الموقع بالعربي والإنجليزي: الغرف وتفاصيل كل غرفة والحجز والحساب وحجوزاتي بالرقم والتقييمات والمرافق والموقع والأسئلة والسياسات.",
      descriptionEn:
        "The bilingual site: home, rooms and room detail, booking, an account with bookings by reference, reviews, amenities, location, FAQ and policies.",
      tech: "TanStack Start",
    },
    {
      nameAr: "كونسول الإدارة",
      nameEn: "Dashboard",
      descriptionAr: "كونسول Next.js منفصل على نفس مشروع Supabase.",
      descriptionEn: "A separate Next.js console on the same Supabase project.",
      tech: "Next.js",
    },
    {
      nameAr: "قاعدة البيانات والهوية",
      nameEn: "Data and auth",
      descriptionAr:
        "Supabase هي طبقة البيانات والهوية كلها: ست migrations فيها الجداول وسياسات RLS ودالة submit_inquiry والمشغلات والـrealtime والغرف والتوفر والفهارس، ودخول برابط سحري.",
      descriptionEn:
        "Supabase carries the whole data and auth layer: six migrations for the core schema, RLS policies, the submit_inquiry RPC, triggers and realtime, rooms and availability, and indexes, with magic-link sign-in.",
      tech: "Supabase",
    },
    {
      nameAr: "خدمة الباك إند",
      nameEn: "Backend service",
      descriptionAr:
        "مفيش خدمة باك إند في النسخة دي: مجلد backend فيه README بس، وبيقول إن خدمة Node/Express/Drizzle على الاستعداد لأن Supabase كفاية للهوية والصلاحيات والدوال اللحظية والتخزين.",
      descriptionEn:
        "There is no backend service in this build: backend/ holds a README only, saying the Node/Express/Drizzle service is on standby because Supabase covers auth, RLS, RPC, realtime and storage.",
      tech: null,
    },
    {
      nameAr: "الدفع",
      nameEn: "Payment",
      descriptionAr:
        "غير مكتمل: الموقع بيعرض Paymob وكاش وInstaPay، بس مفيش كود بوابة دفع، فالحجز طلب مش حجز مدفوع.",
      descriptionEn:
        "Incomplete: the site shows Paymob, cash and InstaPay, but there is no gateway code, so a booking is a request rather than a paid reservation.",
      tech: null,
    },
  ],
  "al-goroob-tourism": [
    {
      nameAr: "الموقع",
      nameEn: "Site",
      descriptionAr: "موقع الوكالة بالعربي والإنجليزي: طيران وفنادق وتأشيرات ورحلات.",
      descriptionEn: "The bilingual agency site: flights, hotels, visas and packages.",
      tech: "React",
    },
    {
      nameAr: "الـAPI",
      nameEn: "API",
      descriptionAr: "خدمة Express بتقدّم بيانات حية وبتخدّم الموقع المبني في الإنتاج.",
      descriptionEn: "Express server serving three live-data endpoints and the built site.",
      tech: "Express",
    },
    {
      nameAr: "كونسول الإدارة",
      nameEn: "Admin console",
      descriptionAr: "إدارة الاستفسارات وحالتها على /admin بدل ما تقعد في إيميل.",
      descriptionEn: "Inquiry management at /admin, with a status per inquiry.",
      tech: "React",
    },
  ],
  "adnan-tours": [
    {
      nameAr: "الموقع العام",
      nameEn: "Public website",
      descriptionAr: "موقع العملاء بالعربي والإنجليزي: فنادق وطيران وتأشيرات وبرامج.",
      descriptionEn:
        "The customer-facing site in Arabic and English: hotels, flights, visas, programmes.",
      tech: null,
    },
    {
      nameAr: "لوحة العمليات",
      nameEn: "Operations dashboard",
      descriptionAr: "لوحة المكتب لإدارة المحتوى والعمليات.",
      descriptionEn: "The desk's dashboard for operations and content.",
      tech: null,
    },
    {
      nameAr: "الـAPI",
      nameEn: "API",
      descriptionAr: "خدمة ASP.NET Core فيها قواعد العمل والهوية والتخزين.",
      descriptionEn: "ASP.NET Core service holding the business rules, identity and persistence.",
      tech: "ASP.NET Core",
    },
  ],
  awzan: [
    {
      nameAr: "الواجهة",
      nameEn: "Front end",
      descriptionAr: "واجهة Vite للعقارات والمواقع والمطوّرين.",
      descriptionEn: "The Vite single-page catalogue of properties, locations and developers.",
      tech: "Vite",
    },
    {
      nameAr: "الـAPI",
      nameEn: "API",
      descriptionAr: "خدمة Express بتخدّم الواجهة المبنية وواجهة قراءة بس.",
      descriptionEn: "Express serving the built app plus a read-only API.",
      tech: "Express",
    },
  ],
  egyproperty: [
    {
      nameAr: "المتجر",
      nameEn: "Storefront",
      descriptionAr: "واجهة العرض بالعربي والإنجليزي للفلل والبنتهاوس والوحدات الساحلية.",
      descriptionEn: "The bilingual storefront for villas, penthouses and coastal homes.",
      tech: "Next.js",
    },
    {
      nameAr: "كونسول الإدارة",
      nameEn: "Admin console",
      descriptionAr: "كونسول منفصل للمخزون والـCRM والصلاحيات والتحليلات.",
      descriptionEn: "A separate console for inventory, CRM, RBAC and analytics.",
      tech: "Next.js",
    },
    {
      nameAr: "الـAPI",
      nameEn: "API",
      descriptionAr: "خدمة ASP.NET Core على EF Core وPostgreSQL.",
      descriptionEn: "ASP.NET Core API over EF Core and PostgreSQL.",
      tech: "ASP.NET Core",
    },
  ],
  "marseilia-group": [
    {
      nameAr: "البوابة العامة",
      nameEn: "Public portal",
      descriptionAr: "بوابة المشروعات والأخبار والفروع مع البحث والفلاتر.",
      descriptionEn: "The public portal: projects, news, branches, search and filters.",
      tech: "Angular",
    },
    {
      nameAr: "مساحة الـCRM",
      nameEn: "CRM workspace",
      descriptionAr: "متابعات اليوم، ومحرر العقار والوسائط، وتاريخ الأسعار، وخط سير العملاء.",
      descriptionEn:
        "Today's follow-ups, the property and media editor, price history, lead pipeline.",
      tech: "Angular",
    },
    {
      nameAr: "الـAPI",
      nameEn: "API",
      descriptionAr: "خدمة .NET 10 بمعمارية نظيفة وقاعدة SQL Server واحدة للاتنين.",
      descriptionEn:
        "One .NET 10 Clean Architecture API and one SQL Server schema behind both apps.",
      tech: ".NET",
    },
  ],
  gammbaz: [
    {
      nameAr: "الواجهة",
      nameEn: "Front end",
      descriptionAr:
        "واجهة React بتعرض الكتالوج والسلة والقصص، من غير دفع ولا أوردرات في النسخة دي.",
      descriptionEn:
        "The React storefront: catalogue, cart state and story pages. This preview takes no orders and no payment.",
      tech: "React",
    },
    {
      nameAr: "الـAPI",
      nameEn: "API",
      descriptionAr: "خدمة Express للقراءة بس، بتخدّم الواجهة المبنية على نفس الأصل.",
      descriptionEn: "A read-only Express API serving the built storefront on the same origin.",
      tech: "Express",
    },
    {
      nameAr: "طبقة البيانات",
      nameEn: "Data layer",
      descriptionAr: "إعداد Firebase للكتالوج، من غير أي موارد منشورة في النسخة دي.",
      descriptionEn:
        "Firebase wired for the catalogue, with no resources deployed in this preview.",
      tech: "Firebase",
    },
  ],
  "beit-el-saad": [
    {
      nameAr: "المتجر",
      nameEn: "Storefront",
      descriptionAr: "متجر الإضاءة والزجاج المنفوخ يدويًا، والطلبات الخاصة، وصفحة التجار.",
      descriptionEn:
        "The lighting and blown-glass storefront, bespoke commissions and the trade page.",
      tech: "React",
    },
    {
      nameAr: "الـAPI",
      nameEn: "API",
      descriptionAr: "دوال Cloudflare Pages فوق D1 للطلبات والمخزون وطلبات الاستوديو.",
      descriptionEn: "Cloudflare Pages Functions over D1 for orders, stock and studio requests.",
      tech: "Pages Functions",
    },
    {
      nameAr: "لوحة الطلبات",
      nameEn: "Admin",
      descriptionAr: "لوحة على /admin محمية بكود: الطلبات والطلبات الخاصة والتجار.",
      descriptionEn: "A passcode-protected /admin for orders, commissions and trade requests.",
      tech: "Pages Functions",
    },
  ],
  sal7lyy: [
    {
      nameAr: "تطبيق العميل",
      nameEn: "Customer app",
      descriptionAr: "حجز الزيارة ومتابعة حالتها.",
      descriptionEn: "Booking a visit and following its state.",
      tech: "React",
    },
    {
      nameAr: "تطبيق الفني",
      nameEn: "Technician app",
      descriptionAr: "استلام الشغل وتحديث حالته.",
      descriptionEn: "Taking the job and moving it forward.",
      tech: "React",
    },
    {
      nameAr: "مساحة العمليات",
      nameEn: "Operations workspace",
      descriptionAr: "توزيع الشغل ومتابعة الفنيين والفواتير والضمانات وسجل النشاط.",
      descriptionEn: "Dispatching, technicians, invoices, warranties and the audit history.",
      tech: "React",
    },
    {
      nameAr: "الـAPI",
      nameEn: "API",
      descriptionAr: "خدمة Express مع قناة WebSocket عشان حالة الشغل توصل للطرفين فورًا.",
      descriptionEn:
        "Express API with a WebSocket channel so a job's state reaches both sides live.",
      tech: "Express",
    },
  ],
  stepinside: [
    {
      nameAr: "تجربة الواجهة",
      nameEn: "Web experience",
      descriptionAr: "عرض المنتجات ثلاثي الأبعاد ومعاينات الواقع المعزز ومخططات الأرضيات.",
      descriptionEn: "3D product views, WebAR previews and floor-plan walkthroughs.",
      tech: "React",
    },
    {
      nameAr: "الـAPI",
      nameEn: "API",
      descriptionAr: "خدمة Express على Bun بتحقق Zod وتخزين Prisma على PostgreSQL.",
      descriptionEn:
        "Express API on Bun, validated with Zod, persisting through Prisma to PostgreSQL.",
      tech: "Express",
    },
    {
      nameAr: "الكونسول",
      nameEn: "Console",
      descriptionAr: "جلسات على السيرفر بسبع أدوار واتناشر صلاحية.",
      descriptionEn: "Server-side sessions with seven roles and twelve permissions.",
      tech: "Express",
    },
  ],
};

interface RelationSeed {
  readonly from: string;
  readonly to: string;
  readonly labelAr: string;
  readonly labelEn: string;
}

/**
 * Only pairs where both sides were read in their own repository. The site-and-dashboard
 * pairs are not here because those apps live inside one repository, so they are components
 * of one entry rather than two entries to link.
 */
const relations: readonly RelationSeed[] = [
  {
    from: "al-goroob-tourism",
    to: "adnan-tours",
    labelAr: "نفس الشكل: موقع ولوحة عمليات وAPI",
    labelEn: "Same shape: site, operations dashboard and API",
  },
  {
    from: "egyproperty",
    to: "marseilia-group",
    labelAr: "عقارات: واجهة عرض وكونسول إدارة",
    labelEn: "Real estate: storefront and admin console",
  },
  {
    from: "duset-hotels",
    to: "dahab-hostel",
    labelAr: "فندق: موقع وAPI ولوحة فريق",
    labelEn: "Hotel: site, API and staff dashboard",
  },
];

async function main(): Promise<void> {
  const written: string[] = [];
  const skipped: string[] = [];
  const missing: string[] = [];

  for (const [slug, parts] of Object.entries(components)) {
    const project = await prisma.project.findUnique({
      where: { slug },
      select: { id: true, _count: { select: { components: true } } },
    });
    if (!project) {
      missing.push(slug);
      continue;
    }
    if (project._count.components > 0) {
      skipped.push(slug);
      continue;
    }

    await prisma.projectComponent.createMany({
      data: parts.map((part, index) => ({
        projectId: project.id,
        nameAr: part.nameAr,
        nameEn: part.nameEn,
        descriptionAr: part.descriptionAr,
        descriptionEn: part.descriptionEn,
        tech: part.tech,
        sortOrder: index,
      })),
    });
    written.push(slug);
  }

  const linked: string[] = [];
  for (const relation of relations) {
    const [from, to] = await Promise.all([
      prisma.project.findUnique({ where: { slug: relation.from }, select: { id: true } }),
      prisma.project.findUnique({ where: { slug: relation.to }, select: { id: true } }),
    ]);
    if (!from || !to) {
      missing.push(`${relation.from}->${relation.to}`);
      continue;
    }
    await prisma.projectRelation.upsert({
      where: { sourceId_targetId: { sourceId: from.id, targetId: to.id } },
      create: {
        sourceId: from.id,
        targetId: to.id,
        labelAr: relation.labelAr,
        labelEn: relation.labelEn,
      },
      update: {},
    });
    linked.push(`${relation.from}->${relation.to}`);
  }

  console.log(`components written: ${written.length} (${written.join(", ")})`);
  console.log(`components skipped, already filled: ${skipped.length} (${skipped.join(", ")})`);
  console.log(`relations written: ${linked.length} (${linked.join(", ")})`);
  if (missing.length > 0) console.log(`not found in the database: ${missing.join(", ")}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
