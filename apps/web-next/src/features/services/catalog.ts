import type { Locale } from "@/i18n";

const localized = {
  en: {
    picker: "Browse services",
    includes: "Scope examples",
    cta: "Talk about this service",
    rows: [
      [
        "Business websites",
        "Launch a fast bilingual site that helps prospective customers find you and reach the right person.",
        [
          "Custom responsive interface and RTL",
          "SEO setup and editable content options",
          "Enquiry forms, WhatsApp and analytics setup",
        ],
      ],
      [
        "Property search and listings",
        "Give buyers a searchable view of your inventory and staff a clear way to manage what gets published.",
        [
          "Faceted search and location filters",
          "Listing media and availability rules",
          "Enquiry routing and publishing workflows",
        ],
      ],
      [
        "Booking and hospitality platforms",
        "Make it easy to browse rooms or experiences and move from dates and availability to a reservation.",
        [
          "Bilingual room or experience catalogue",
          "Availability and booking workflows",
          "Scoped booking provider integrations",
        ],
      ],
      [
        "Brokerage and operations software",
        "Replace manual handoffs with role-based workflows for agents, management and partners.",
        [
          "Tenant boundaries and permissions",
          "Lead assignment and commission rules",
          "CRM and ERP integration",
        ],
      ],
      [
        "Dashboards and smart buildings",
        "Bring live device telemetry and site activity into a dashboard operators can use daily.",
        ["Events and live feeds", "Operational views and search", "Access controls and monitoring"],
      ],
      [
        "Performance and platform rescue",
        "Diagnose the slow or fragile part of a live product and fix it without committing to a rewrite by default.",
        [
          "Frontend and database profiling",
          "Query, media and caching improvements",
          "Deployment and reliability review",
        ],
      ],
      [
        "Fractional technical leadership",
        "Give your team a senior technical owner for architecture decisions and delivery without a full-time hire.",
        [
          "Architecture review and delivery plan",
          "Review of code, tests and releases",
          "Practical handover and team guidance",
        ],
      ],
    ],
  },
  ar: {
    picker: "تصفّح الخدمات",
    includes: "أمثلة على نطاق العمل",
    cta: "ناقش هذه الخدمة",
    rows: [
      [
        "مواقع الشركات",
        "أطلق موقعًا سريعًا باللغتين يساعد العملاء على الوصول إليك والتواصل مع الشخص المناسب.",
        [
          "واجهة متجاوبة تدعم العربية من اليمين لليسار",
          "إعداد محركات البحث وخيارات تحرير المحتوى",
          "نماذج استفسار وواتساب وإعداد التحليلات",
        ],
      ],
      [
        "البحث العقاري وإدارة الإعلانات",
        "اعرض العقارات بشكل قابل للبحث وأعطِ فريقك طريقة واضحة لإدارة ما يُنشر.",
        [
          "بحث متعدد الفلاتر وحسب الموقع",
          "صور العقارات وقواعد التوفر",
          "توجيه الاستفسارات ومسارات النشر",
        ],
      ],
      [
        "منصات الحجز والضيافة",
        "سهّل على الضيف تصفّح الغرف أو التجارب ومراجعة التوفر قبل الحجز.",
        ["كتالوج غرف أو تجارب باللغتين", "مسارات التوفر والحجز", "ربط مزوّدي الحجز حسب النطاق"],
      ],
      [
        "أنظمة الوساطة وإدارة العمليات",
        "استبدل التنسيق اليدوي بمسارات عمل وصلاحيات واضحة للوسطاء والإدارة والشركاء.",
        [
          "عزل بيانات المؤسسات والصلاحيات",
          "توزيع الاستفسارات وقواعد العمولات",
          "ربط أنظمة إدارة العملاء والموارد",
        ],
      ],
      [
        "لوحات المتابعة والمباني الذكية",
        "اجمع بيانات الأجهزة والنشاط المباشر في لوحة يستخدمها فريق التشغيل يوميًا.",
        ["أحداث وتحديثات لحظية", "لوحات تشغيل وبحث", "صلاحيات ومراقبة"],
      ],
      [
        "تحسين الأداء وإصلاح المنصات",
        "حدّد الجزء البطيء أو غير المستقر في منتج قائم وأصلحه دون افتراض أن الحل هو إعادة البناء.",
        [
          "تحليل أداء الواجهة وقاعدة البيانات",
          "تحسين الاستعلامات والوسائط والتخزين المؤقت",
          "مراجعة النشر والاعتمادية",
        ],
      ],
      [
        "قيادة تقنية بدوام جزئي",
        "أضف مسؤولًا تقنيًا خبيرًا لقرارات البنية والتسليم من دون تعيين بدوام كامل.",
        [
          "مراجعة البنية وخطة التسليم",
          "مراجعة الكود والاختبارات والإصدارات",
          "تسليم عملي وتوجيه للفريق",
        ],
      ],
    ],
  },
} as const satisfies Record<
  Locale,
  {
    picker: string;
    includes: string;
    cta: string;
    rows: readonly (readonly [string, string, readonly string[]])[];
  }
>;

export const getServiceCatalog = (locale: Locale) => localized[locale];
