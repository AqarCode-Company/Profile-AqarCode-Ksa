/**
 * The About tab's storyboard: one frame per chapter of the studio's history.
 *
 * Every fact here is read from the catalogue (`apps/api/prisma/seed-projects.ts`) or from
 * the studio's own copy. `year` is only filled where the year is actually known — the
 * practice start year is the one the site already counts from (`app/config/studio.ts`),
 * and "today" is the catalogue as it stands. Chapters whose year is not recorded keep
 * `year: null` and the card simply shows no year instead of guessing one.
 *
 * The frames are listed newest first, which is the order the page reads them in: the most
 * recent achievement is the first card a reader meets. The dashboard's own rows keep their
 * ascending sortOrder, so the recorded sequence is not changed anywhere — only the order the
 * page asks for them in.
 *
 * When the dashboard takes this over, one row per frame is enough:
 * StoryChapter(id, slug, year, sectorEn, sectorAr, titleEn, titleAr, bodyEn, bodyAr,
 * sortOrder) plus the project slugs it points at. Nothing in the component assumes more
 * than the shape below, so swapping this array for that read changes one file.
 */

export type StoryboardProject = {
  /** A catalogue slug, so the chip links to the project page that already exists. */
  slug: string;
  nameEn: string;
  nameAr: string;
};

export type StoryboardFrame = {
  id: string;
  /** The chapter's year, or null when it is not recorded anywhere. */
  year: string | null;
  sectorEn: string;
  sectorAr: string;
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
  projects: readonly StoryboardProject[];
  stack: readonly string[];
};

export const storyboardFrames: readonly StoryboardFrame[] = [
  {
    id: "today",
    year: "2026",
    sectorEn: "Today",
    sectorAr: "النهاردة",
    titleEn: "Sixteen builds, three markets",
    titleAr: "16 مشروع في 3 أسواق",
    bodyEn:
      "Sixteen builds across Egypt, Saudi Arabia and the UAE, bilingual by default, on one stack the studio maintains itself: Next.js and React in front, ASP.NET Core, NestJS and Express behind, PostgreSQL, Supabase and Prisma holding the data.",
    bodyAr:
      "16 مشروع في مصر والسعودية والإمارات، لغتين بشكل افتراضي، على ستاك واحدة الاستوديو بيمسكها بنفسه: Next.js وReact في الواجهة، وASP.NET Core وNestJS وExpress في الخلف، وPostgreSQL وSupabase وPrisma للبيانات.",
    projects: [],
    stack: [
      "Next.js",
      "React",
      "ASP.NET Core",
      "NestJS",
      "Express",
      "PostgreSQL",
      "Supabase",
      "Prisma",
    ],
  },
  {
    id: "retail-and-operations",
    year: null,
    sectorEn: "Retail and operations",
    sectorAr: "التجزئة والتشغيل",
    titleEn: "Storefronts that take orders, software that dispatches them",
    titleAr: "متاجر بتستقبل طلبات وبرمجيات بتوزّعها",
    bodyEn:
      "Made-to-measure curtains, hand-poured candles, hand-blown glass, home maintenance in Upper Egypt and a 3D/AR showroom: storefront, admin desk and API shipped from one repository.",
    bodyAr:
      "ستائر على المقاس، وشموع مصبوبة يدويًا، وزجاج منفوخ، وصيانة منازل في الصعيد، وصالة عرض 3D/AR: المتجر ولوحة الإدارة والـAPI من مستودع واحد.",
    projects: [
      { slug: "vingo-roll", nameEn: "Vingo Roll", nameAr: "فينغو رول" },
      { slug: "beit-el-saad", nameEn: "Beit El Saad", nameAr: "بيت السعد" },
      { slug: "gammbaz", nameEn: "GAMMBAZ", nameAr: "جامباز" },
      { slug: "new-cetris", nameEn: "New Cetris", nameAr: "نيو سيتريس" },
      { slug: "sal7lyy", nameEn: "Sal7lyy", nameAr: "صالحلي" },
      { slug: "stepinside", nameEn: "StepInside", nameAr: "ستب إنسايد" },
    ],
    stack: ["React", "Next.js", "Cloudflare D1", "SQLite", "Three.js"],
  },
  {
    id: "real-estate",
    year: null,
    sectorEn: "Real estate",
    sectorAr: "العقار",
    titleEn: "Catalogues, CRM and tenant boundaries",
    titleAr: "كتالوجات وCRM وحدود بين المستأجرين",
    bodyEn:
      "Listing catalogues for New Cairo, Sheikh Zayed and the North Coast, a 25-year Egyptian developer with investor relations, and a UAE advisory catalogue for Abu Dhabi and Dubai. Each one has the console behind it, not just the shop window.",
    bodyAr:
      "كتالوجات في القاهرة الجديدة والشيخ زايد والساحل الشمالي، ومطوّر مصري عنده 25 سنة في السوق بعلاقات مستثمرين، وكتالوج استشاري في أبوظبي ودبي. كل واحد وراه كونسول إدارة، مش واجهة وبس.",
    projects: [
      { slug: "egyproperty", nameEn: "Egy Property", nameAr: "إيجي بروبرتي" },
      { slug: "marseilia-group", nameEn: "Marseilia Group", nameAr: "مجموعة مرسيليا" },
      { slug: "awzan", nameEn: "AWZAN", nameAr: "أوزان" },
    ],
    stack: ["Next.js", "Angular", ".NET 8", "PostgreSQL", "SQL Server"],
  },
  {
    id: "travel",
    year: null,
    sectorEn: "Travel",
    sectorAr: "السفر",
    titleEn: "Enquiries that do not sit in an inbox",
    titleAr: "استفسارات مش بتقعد في الإنبوكس",
    bodyEn:
      "Agencies where a request has to become a tracked record: flights, hotels, visas, cruises and packages, from Sharjah and Maadi to a Red Sea charter fleet.",
    bodyAr:
      "وكالات لازم الطلب فيها يتحول لسجل متابَع: طيران وفنادق وتأشيرات ورحلات بحرية وباقات، من الشارقة والمعادي لأسطول يخوت في البحر الأحمر.",
    projects: [
      { slug: "al-goroob-tourism", nameEn: "Al Goroob Tourism", nameAr: "الجروب للسياحة" },
      { slug: "adnan-tours", nameEn: "Adnan Tours", nameAr: "عدنان تورز" },
      { slug: "almarsa-yacht", nameEn: "Al Marsa Yacht", nameAr: "المرسى لليخوت" },
    ],
    stack: ["React", "Angular", "Express", "Firestore", "ASP.NET Core"],
  },
  {
    id: "hospitality",
    year: null,
    sectorEn: "Hospitality",
    sectorAr: "الضيافة",
    titleEn: "Rooms, rates and a desk that answers",
    titleAr: "غرف وأسعار ومكتب بيرد",
    bodyEn:
      "Hotel suites and boutique hotels where the guest site and the front desk read the same inventory: 71 suites in Riyadh, stays across Makkah, Madinah, Jeddah, Riyadh and Dammam, and two hotels in downtown Cairo.",
    bodyAr:
      "أجنحة فندقية وفنادق بوتيك الموقع والمكتب بيقروا نفس المخزون: 71 جناح في الرياض، وإقامات في مكة والمدينة وجدة والرياض والدمام، وفندقين في وسط القاهرة.",
    projects: [
      { slug: "duset-hotels", nameEn: "Duset Hotels", nameAr: "دوسِت للفنادق" },
      { slug: "stayro", nameEn: "Stayro", nameAr: "ستايرو" },
      { slug: "dahab-hostel", nameEn: "Dahab Hostel", nameAr: "دهب هوستل" },
      { slug: "italia-hotel-cairo", nameEn: "Italia Hotel Cairo", nameAr: "فندق إيطاليا القاهرة" },
    ],
    stack: ["Vue", "NestJS", "Next.js", "ASP.NET Core", "TanStack Start", "Supabase"],
  },
  {
    id: "origin",
    year: "2021",
    sectorEn: "Origin",
    sectorAr: "البداية",
    titleEn: "The first build",
    titleAr: "أول مشروع",
    bodyEn:
      "AqarCode starts with one property build taken end to end: the page a buyer sees, the desk that answers it, and the server in between.",
    bodyAr:
      "عقار كود بتبدأ بمشروع واحد متكامل: الصفحة اللي بيشوفها العميل، والمكتب اللي بيرد عليها، والسيرفر اللي بينهم.",
    projects: [],
    stack: [],
  },
];
