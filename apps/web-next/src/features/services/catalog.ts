import type { Locale } from "@/i18n";

const localized = {
  en: {
    picker: "Browse services",
    includes: "What you get",
    forWhom: "Who it is for",
    process: "How it runs",
    details: "Service details",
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
      [
        "Social media management",
        "We run the month for you: the plan, the content, the approval, the publishing and the replies, with a report at the end of it.",
        [
          "Monthly content plan and calendar",
          "Posting on the accounts you already use",
          "Your approval before anything goes out",
          "Replies and messages in one inbox",
          "A monthly report on what the work did",
        ],
      ],
      [
        "Chatbot and messaging",
        "Answer customers on WhatsApp, Messenger, Instagram and Telegram, day or night, with the answers your team already gives.",
        [
          "One bot across the channels you use",
          "Answers built from your own services and prices",
          "Handover to a person when the bot cannot answer",
          "A record of every conversation",
        ],
        "Coming soon",
      ],
      [
        "E-invoicing",
        "Issue the tax invoice the moment the deal closes, from the same record the team already works in.",
        [
          "Invoices issued from the deal, not typed again",
          "The format the Egyptian Tax Authority accepts",
          "Credit notes and cancellations handled",
          "A monthly log of what was issued",
        ],
        "Coming soon",
      ],
      [
        "Review management",
        "Ask every guest or client at the right moment, and answer the bad reviews before they cost you bookings.",
        [
          "Review requests on WhatsApp or by email after the stay",
          "Google, Booking and Facebook reviews in one place",
          "Draft replies for the ones that need care",
          "A monthly read on what moved",
        ],
        "Coming soon",
      ],
      [
        "Paid ads",
        "Run the ads that bring enquiries, and report what each pound bought.",
        [
          "Campaigns set up on Meta and Google",
          "A landing page for each offer",
          "Weekly spend and cost per enquiry",
          "Pausing what does not pay for itself",
        ],
        "Coming soon",
      ],
      [
        "Appointments and bookings",
        "Let clients book themselves, and keep the calendar your team actually runs the day from.",
        [
          "A booking page per branch or service",
          "Reminders on WhatsApp",
          "No-show and cancellation rules",
          "A calendar the front desk works from",
        ],
        "Coming soon",
      ],
      [
        "AI training",
        "Teach the team to use AI on the work they already do, with their own files and their own cases.",
        [
          "A session built on the team's real tasks",
          "Prompts and checklists they keep",
          "A written rule for what may not go into a model",
          "A follow-up session two weeks later",
        ],
        "Coming soon",
      ],
    ],
    answers: [
      [
        "Small and mid-sized businesses that need a credible presence, or that have a site which is slow, out of date, or English-only.",
        [
          "A short discovery to agree the pages and the message.",
          "A build with content review at each section.",
          "Launch with analytics, then a handover.",
        ],
      ],
      [
        "Developers, brokerages and property managers with more inventory than a page of cards can carry.",
        [
          "The inventory and its rules first.",
          "Then the search and filters.",
          "Then the publishing workflow the staff will use daily.",
        ],
      ],
      [
        "Hotels, hostels and experience operators who take reservations directly and want to keep owning the guest relationship.",
        [
          "The catalogue and availability rules.",
          "Then the reservation flow.",
          "Then the connection to the booking provider or payment route you already use.",
        ],
      ],
      [
        "Brokerages, agencies and operators whose work is spread across spreadsheets, messages and one person's memory.",
        [
          "Map the current process.",
          "Agree the roles and the rules.",
          "Build the workflow one stage at a time with the people who will use it.",
        ],
      ],
      [
        "Facilities and operations teams running buildings with sensors, access systems or energy meters already installed.",
        [
          "Agree the events that matter.",
          "Connect the feeds.",
          "Design the views around what the operator does when something looks wrong.",
        ],
      ],
      [
        "Teams with a product in production that has become slow, expensive to run, or risky to release.",
        [
          "Measure before touching anything.",
          "Name the cause with evidence and fix it in order of impact.",
          "Leave the numbers behind so the next change is held to them.",
        ],
      ],
      [
        "Founders and teams shipping software without a senior technical decision-maker, or with one who is stretched across too much.",
        [
          "A review of what exists.",
          "A delivery plan with the decisions that need making.",
          "A standing rhythm of review and unblocking.",
        ],
      ],
      [
        "Businesses whose accounts go quiet for weeks, or that post without a plan and answer messages late.",
        [
          "Agree what the month should achieve.",
          "Build the calendar and write the content.",
          "Approve, publish, reply, and report at the end of the month.",
        ],
      ],
      [
        "Businesses that lose enquiries because nobody answers at night or at the weekend.",
        [
          "Collect the questions customers actually ask.",
          "Write and test the answers on your own channels.",
          "Hand over, then review what it got wrong.",
        ],
      ],
      [
        "Businesses that invoice other businesses in Egypt and key the invoice by hand today.",
        [
          "Connect the tax authority credentials.",
          "Map the services and their tax rates.",
          "Issue for a month, then reconcile it against the accountant's books.",
        ],
      ],
      [
        "Hotels, clinics and restaurants whose rating is decided by the last handful of reviews.",
        [
          "Pick the moment to ask.",
          "Collect the reviews in one place.",
          "Reply, then report what moved.",
        ],
      ],
      [
        "Businesses already spending on ads without knowing which one pays.",
        [
          "Agree the offer and the budget.",
          "Build the landing page and launch.",
          "Report weekly and cut what fails.",
        ],
      ],
      [
        "Clinics, salons and service desks that take bookings by phone today.",
        [
          "Map the services and how long each takes.",
          "Publish the booking page.",
          "Run it beside the phone for a week, then switch.",
        ],
      ],
      [
        "Teams that have been told to use AI and have not changed how they work.",
        [
          "Look at the work and pick three tasks.",
          "Train on those three, live, with their own files.",
          "Follow up on what stuck.",
        ],
      ],
    ],
  },
  ar: {
    picker: "تصفّح الخدمات",
    includes: "اللي بتاخده",
    forWhom: "لمن",
    process: "إزاي بيتم",
    details: "تفاصيل الخدمة",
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
      [
        "إدارة السوشيال ميديا",
        "نتولّى الشهر كله: الخطة والمحتوى والموافقة والنشر والردود، وتقرير في آخره.",
        [
          "خطة محتوى شهرية وجدول نشر",
          "النشر على الحسابات اللي بتستخدمها بالفعل",
          "موافقتك قبل أي حاجة تتنشر",
          "الردود والرسايل في صندوق واحد",
          "تقرير شهري بنتيجة الشغل",
        ],
      ],
      [
        "الشات بوت والمراسلة",
        "ردّ على عملائك على واتساب وماسنجر وإنستجرام وتليجرام، ليل ونهار، بنفس الإجابات اللي فريقك بيديها.",
        [
          "بوت واحد على القنوات اللي بتستخدمها",
          "إجابات مبنية على خدماتك وأسعارك",
          "تحويل لإنسان لما البوت ميعرفش يرد",
          "سجل لكل محادثة",
        ],
        "قريبًا",
      ],
      [
        "الفاتورة الإلكترونية",
        "طلّع فاتورة الضريبة أول ما الصفقة تقفل، من نفس السجل اللي الفريق شغال عليه.",
        [
          "فواتير بتطلع من الصفقة، مش بتتكتب تاني",
          "الصيغة اللي مصلحة الضرائب المصرية بتقبلها",
          "إشعارات دائن وإلغاءات متظبطة",
          "سجل شهري بكل اللي اتطلّع",
        ],
        "قريبًا",
      ],
      [
        "إدارة التقييمات",
        "اطلب التقييم من كل ضيف أو عميل في الوقت الصح، وردّ على التقييمات الوحشة قبل ما تكلفك حجوزات.",
        [
          "طلب تقييم على واتساب أو إيميل بعد الإقامة",
          "تقييمات جوجل وBooking وفيسبوك في مكان واحد",
          "ردود جاهزة للمراجعة في اللي محتاج",
          "قراءة شهرية للحاجة اللي اتغيّرت",
        ],
        "قريبًا",
      ],
      [
        "الإعلانات المدفوعة",
        "شغّل الإعلانات اللي بتجيب استفسارات، وقول كل جنيه جاب إيه.",
        [
          "حملات متظبطة على ميتا وجوجل",
          "صفحة هبوط لكل عرض",
          "تقرير أسبوعي بالمصروف وتكلفة الاستفسار",
          "وقف اللي مش بيجيب",
        ],
        "قريبًا",
      ],
      [
        "المواعيد والحجوزات",
        "خلّي العميل يحجز بنفسه، والكالندر يبقى اللي الفريق شغال منه فعلًا.",
        [
          "صفحة حجز لكل فرع أو خدمة",
          "تذكير على واتساب",
          "قواعد للتأخير والإلغاء",
          "كالندر الاستقبال بيشتغل منه",
        ],
        "قريبًا",
      ],
      [
        "تدريب الذكاء الاصطناعي",
        "درّب الفريق يستخدم الـAI في الشغل اللي بيعمله أصلًا، بملفاته وحالاته.",
        [
          "جلسة مبنية على مهام الفريق الحقيقية",
          "برومبتات وقوايم شغل بيفضلوا معاهم",
          "قاعدة مكتوبة لإيه اللي مينفعش يدخل موديل",
          "جلسة متابعة بعد أسبوعين",
        ],
        "قريبًا",
      ],
    ],
    answers: [
      [
        "الشركات الصغيرة والمتوسطة اللي محتاجة حضور محترم، أو عندها موقع بطيء أو قديم أو إنجليزي بس.",
        [
          "جلسة قصيرة نتفق فيها على الصفحات والرسالة.",
          "تنفيذ مع مراجعة المحتوى قسم قسم.",
          "إطلاق مع التحليلات، وبعدها تسليم.",
        ],
      ],
      [
        "المطوّرين والوسطاء ومديري العقارات اللي عندهم مخزون أكبر من إنه يتحط في صفحة كروت.",
        [
          "المخزون وقواعده الأول.",
          "بعدها البحث والفلاتر.",
          "وبعدها دورة النشر اللي الفريق هيستخدمها كل يوم.",
        ],
      ],
      [
        "الفنادق والهوستلات ومشغّلي التجارب اللي بياخدوا حجوزات مباشرة وعايزين يفضلوا ماسكين علاقتهم بالضيف.",
        [
          "الكتالوج وقواعد الإتاحة.",
          "بعدها مسار الحجز.",
          "وبعدها الربط بمزوّد الحجز أو طريقة الدفع اللي بتستخدمها أصلًا.",
        ],
      ],
      [
        "مكاتب الوساطة والوكالات والمشغّلين اللي شغلهم متفرّق بين شيتات ورسايل وذاكرة شخص واحد.",
        [
          "نرسم العملية الحالية.",
          "نتفق على الأدوار والقواعد.",
          "نبني المسار مرحلة مرحلة مع الناس اللي هتستخدمه.",
        ],
      ],
      [
        "فرق التشغيل وإدارة المرافق اللي عندها مبانٍ فيها حساسات أو أنظمة دخول أو عدادات طاقة بالفعل.",
        [
          "نتفق على الأحداث المهمة.",
          "نوصّل المصادر.",
          "نصمّم الشاشات على حسب اللي المشغّل بيعمله لما حاجة تبان غلط.",
        ],
      ],
      [
        "الفرق اللي عندها منتج في الإنتاج بقى بطيء أو مكلف في التشغيل أو خطر إنه يتنشر.",
        [
          "نقيس قبل ما نلمس أي حاجة.",
          "نسمّي السبب بدليل ونصلّح بالترتيب حسب التأثير.",
          "نسيب الأرقام عشان أي تغيير جديد يتحاسب عليها.",
        ],
      ],
      [
        "المؤسسين والفرق اللي بتطلّع سوفتوير من غير صاحب قرار تقني كبير، أو اللي عنده واحد مشغول أكتر من طاقته.",
        [
          "مراجعة اللي موجود.",
          "خطة تسليم توضّح القرارات اللي محتاجة تتاخد.",
          "إيقاع ثابت من المراجعة وإزالة العوائق.",
        ],
      ],
      [
        "شركات حساباتها بتقف أسابيع، أو بتنشر من غير خطة وبتتأخر في الرد على الرسايل.",
        [
          "نتفق الشهر هدفه إيه.",
          "نبني الجدول ونكتب المحتوى.",
          "موافقة، نشر، ردود، وتقرير آخر الشهر.",
        ],
      ],
      [
        "شركات بتخسر استفسارات لأن محدش بيرد بالليل أو في الويكند.",
        [
          "نجمع الأسئلة اللي العملاء بيسألوها فعلًا.",
          "نكتب الإجابات ونجربها على قنواتك.",
          "تسليم، وبعدها مراجعة اللي غلط فيه.",
        ],
      ],
      [
        "شركات بتفوتِر شركات تانية في مصر وبتكتب الفاتورة بإيدها دلوقتي.",
        [
          "نوصّل بيانات مصلحة الضرائب.",
          "نظبط الخدمات ونسب الضريبة.",
          "نطلّع شهر كامل، وبعدها نطابقه على دفاتر المحاسب.",
        ],
      ],
      [
        "فنادق وعيادات ومطاعم تقييمها بيتحدد بآخر كام تقييم.",
        [
          "نختار اللحظة اللي نطلب فيها التقييم.",
          "نجمع التقييمات في مكان واحد.",
          "نرد، وبعدها نوريك اللي اتغيّر.",
        ],
      ],
      [
        "شركات بتصرف على إعلانات من غير ما تعرف أنهي واحد بيجيب.",
        [
          "نتفق على العرض والميزانية.",
          "نبني صفحة الهبوط ونطلق.",
          "تقرير أسبوعي ووقف اللي مش نافع.",
        ],
      ],
      [
        "عيادات وصالونات ومكاتب خدمة بتاخد الحجز بالتليفون دلوقتي.",
        [
          "نرسم الخدمات ومدة كل واحدة.",
          "ننشر صفحة الحجز.",
          "نشغّلها جنب التليفون أسبوع، وبعدها نحوّل.",
        ],
      ],
      [
        "فرق اتقالها استخدم الـAI ولسه مغيّرتش طريقة شغلها.",
        [
          "نبص على الشغل ونختار ٣ مهام.",
          "ندرّب على التلاتة دول، لايف، بملفاتهم.",
          "متابعة على اللي اتمسك بيه.",
        ],
      ],
    ],
  },
} as const satisfies Record<
  Locale,
  {
    picker: string;
    includes: string;
    forWhom: string;
    process: string;
    details: string;
    cta: string;
    rows: readonly (readonly [string, string, readonly string[], string?])[];
    answers: readonly (readonly [string, readonly string[]])[];
  }
>;

export const serviceIds = [
  "business-websites",
  "property-search",
  "booking-hospitality",
  "brokerage-operations",
  "dashboards-smart-buildings",
  "performance-rescue",
  "fractional-technical-leadership",
  "social-media",
  "chatbot-messaging",
  "e-invoicing",
  "review-management",
  "paid-ads",
  "appointments",
  "ai-training",
] as const;

export type ServiceEntry = {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly audience: string;
  readonly process: readonly string[];
  readonly deliverables: readonly string[];
  /** A short label beside the title when the service is not ready to deliver yet. */
  readonly badge: string | null;
};

/** One complete localized entry, shared by the server-rendered page and its JSON-LD. */
export function getServiceEntries(locale: Locale): readonly ServiceEntry[] {
  const copy = localized[locale];
  return copy.rows.map(([title, description, deliverables, badge], index) => {
    const [audience, process] = copy.answers[index] ?? ["", []];
    return {
      id: serviceIds[index] ?? "service-" + String(index + 1),
      title,
      description,
      audience,
      process,
      deliverables,
      badge: badge ?? null,
    };
  });
}

export const getServiceCatalog = (locale: Locale) => localized[locale];
