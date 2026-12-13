/**
 * The About tab's storyboard, as it stands in `apps/web-next/src/features/about/frames.ts`.
 *
 * Six chapters, the same copy the page already renders, so running this changes nothing on
 * screen. Every project slug below is a catalogue entry; the page resolves their names.
 * The four chapters whose year is not recorded keep `year: null` on purpose — a guessed year
 * is exactly what this tab must not print. The dashboard edits the year from then on.
 *
 * Run once after the migration: `bun prisma/seed-story-chapters.ts`.
 * Safe to run twice: it skips entirely when any chapter already exists, so a dashboard edit
 * is never overwritten by a re-seed.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface Chapter {
  readonly slug: string;
  readonly year: string | null;
  readonly sectorEn: string;
  readonly sectorAr: string;
  readonly titleEn: string;
  readonly titleAr: string;
  readonly bodyEn: string;
  readonly bodyAr: string;
  readonly projects: readonly string[];
  readonly stack: readonly string[];
}

const chapters: readonly Chapter[] = [
  {
    slug: "origin",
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
  {
    slug: "hospitality",
    year: null,
    sectorEn: "Hospitality",
    sectorAr: "الضيافة",
    titleEn: "Rooms, rates and a desk that answers",
    titleAr: "غرف وأسعار ومكتب بيرد",
    bodyEn:
      "Hotel suites and boutique hotels where the guest site and the front desk read the same inventory: 71 suites in Riyadh, stays across Makkah, Madinah, Jeddah, Riyadh and Dammam, and two hotels in downtown Cairo.",
    bodyAr:
      "أجنحة فندقية وفنادق بوتيك الموقع والمكتب بيقروا نفس المخزون: 71 جناح في الرياض، وإقامات في مكة والمدينة وجدة والرياض والدمام، وفندقين في وسط القاهرة.",
    projects: ["duset-hotels", "stayro", "dahab-hostel", "italia-hotel-cairo"],
    stack: ["Vue", "NestJS", "Next.js", "ASP.NET Core", "TanStack Start", "Supabase"],
  },
  {
    slug: "travel",
    year: null,
    sectorEn: "Travel",
    sectorAr: "السفر",
    titleEn: "Enquiries that do not sit in an inbox",
    titleAr: "استفسارات مش بتقعد في الإنبوكس",
    bodyEn:
      "Agencies where a request has to become a tracked record: flights, hotels, visas, cruises and packages, from Sharjah and Maadi to a Red Sea charter fleet.",
    bodyAr:
      "وكالات لازم الطلب فيها يتحول لسجل متابَع: طيران وفنادق وتأشيرات ورحلات بحرية وباقات، من الشارقة والمعادي لأسطول يخوت في البحر الأحمر.",
    projects: ["al-goroob-tourism", "adnan-tours", "almarsa-yacht"],
    stack: ["React", "Angular", "Express", "Firestore", "ASP.NET Core"],
  },
  {
    slug: "real-estate",
    year: null,
    sectorEn: "Real estate",
    sectorAr: "العقار",
    titleEn: "Catalogues, CRM and tenant boundaries",
    titleAr: "كتالوجات وCRM وحدود بين المستأجرين",
    bodyEn:
      "Listing catalogues for New Cairo, Sheikh Zayed and the North Coast, a 25-year Egyptian developer with investor relations, and a UAE advisory catalogue for Abu Dhabi and Dubai. Each one has the console behind it, not just the shop window.",
    bodyAr:
      "كتالوجات في القاهرة الجديدة والشيخ زايد والساحل الشمالي، ومطوّر مصري عنده 25 سنة في السوق بعلاقات مستثمرين، وكتالوج استشاري في أبوظبي ودبي. كل واحد وراه كونسول إدارة، مش واجهة وبس.",
    projects: ["egyproperty", "marseilia-group", "awzan"],
    stack: ["Next.js", "Angular", ".NET 8", "PostgreSQL", "SQL Server"],
  },
  {
    slug: "retail-and-operations",
    year: null,
    sectorEn: "Retail and operations",
    sectorAr: "التجزئة والتشغيل",
    titleEn: "Storefronts that take orders, software that dispatches them",
    titleAr: "متاجر بتستقبل طلبات وبرمجيات بتوزّعها",
    bodyEn:
      "Made-to-measure curtains, hand-poured candles, hand-blown glass, home maintenance in Upper Egypt and a 3D/AR showroom: storefront, admin desk and API shipped from one repository.",
    bodyAr:
      "ستائر على المقاس، وشموع مصبوبة يدويًا، وزجاج منفوخ، وصيانة منازل في الصعيد، وصالة عرض 3D/AR: المتجر ولوحة الإدارة والـAPI من مستودع واحد.",
    projects: ["vingo-roll", "beit-el-saad", "gammbaz", "new-cetris", "sal7lyy", "stepinside"],
    stack: ["React", "Next.js", "Cloudflare D1", "SQLite", "Three.js"],
  },
  {
    slug: "today",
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
];

async function main() {
  const existing = await prisma.storyChapter.count();
  if (existing > 0) {
    console.log(`story chapters: ${existing} already in the database, nothing written.`);
    return;
  }

  await prisma.storyChapter.createMany({
    data: chapters.map((chapter, index) => ({ ...chapter, sortOrder: index })),
  });
  console.log(`story chapters: ${chapters.length} written.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
