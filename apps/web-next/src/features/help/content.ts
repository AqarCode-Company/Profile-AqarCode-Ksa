import type { Locale } from "@/i18n";

export const helpPages = ["terms", "privacy", "refunds", "cookies", "support", "faq"] as const;
export type HelpPage = (typeof helpPages)[number];
export type HelpContent = {
  title: string;
  intro: string;
  sections: readonly (readonly [string, string])[];
};
type HelpCopy = {
  label: string;
  draft: string;
  notice: string;
  contact: string;
  settings: string;
  pages: Readonly<Record<HelpPage, HelpContent>>;
};

export const helpCopy: Record<Locale, HelpCopy> = {
  en: {
    label: "Help and policies",
    draft: "Draft pending legal review",
    notice:
      "This page is a draft, not a final policy or contract. Bracketed items are open decisions. Confirm the agreed terms in writing before starting a project.",
    contact: "Contact AqarCode",
    settings: "Open cookie settings",
    pages: {
      terms: {
        title: "Terms and conditions",
        intro: "Draft terms for AqarCode website and software development projects.",
        sections: [
          [
            "Scope and approval",
            "A written proposal should identify the deliverables, exclusions, dependencies, price and acceptance criteria. Agree any change to scope, cost or schedule in writing before that work begins.",
          ],
          [
            "Fees and running costs",
            "Development is a one-time project fee. Operating costs, such as hosting or provider subscriptions, are separate. The client can choose their own provider account or AqarCode's. The domain is registered in the client's name. The proposal should specify who pays each provider, who renews each service, and how access is handed over.",
          ],
          [
            "Delivery and acceptance",
            "Delivery estimates depend on the agreed scope and on receiving the required content, approvals and account access. [To agree: milestones, acceptance process and payment schedule.]",
          ],
          [
            "Ownership and licensing",
            "The proposal should identify what is handed over, including code, content, credentials and documentation where applicable, and distinguish client materials, existing tools and third-party licenses. [To agree: IP transfer or license terms.]",
          ],
          [
            "Legal details to review",
            "[To confirm: contracting entity, registered address, applicable law and dispute process, confidentiality, cancellation terms and liability provisions.]",
          ],
        ],
      },
      privacy: {
        title: "Privacy policy",
        intro:
          "What the AqarCode website collects when you use its public contact form, and what still needs to be confirmed.",
        sections: [
          [
            "What the form collects",
            "The form asks for your name, email and message. A phone number and subject are optional. The submission records the site language and the page it came from. The server may also record the browser's user-agent string alongside the message.",
          ],
          [
            "How enquiries are handled",
            "The website stores submissions so authorized staff can review and respond to enquiries. Do not include passwords, payment details, or personal information about clients or tenants in the form.",
          ],
          [
            "Providers and external links",
            "Links to services such as WhatsApp or project demos take you to other sites with their own privacy notices. [To confirm: the website's hosting and database providers, processing locations, any data transfers and applicable safeguards.]",
          ],
          [
            "Retention and privacy requests",
            "To ask about information you sent or request a correction or deletion, use the contact page. [To confirm: data controller, privacy contact, retention periods, lawful bases where required, and applicable rights and complaint routes.]",
          ],
          [
            "Client project data",
            "This draft describes the AqarCode website. Any handling of personal data in a client's property, booking or other platform should be covered separately in the project agreement. [To agree: responsibilities, data processing terms and return or deletion at handover.]",
          ],
        ],
      },
      refunds: {
        title: "Refund and cancellation policy",
        intro: "How to raise a refund or cancellation request for a project or a provider charge.",
        sections: [
          [
            "Project development",
            "Development is a one-time project fee. A cancellation or refund request should be assessed against the signed agreement and the stage of work. [To agree: eligibility before kickoff, treatment of completed milestones and deposits, and any cancellation charges.]",
          ],
          [
            "Operating and third-party costs",
            "Hosting, subscriptions and other vendor charges are separate. If the charge was paid directly to a provider, check that provider's cancellation and refund rules. If AqarCode arranged it, identify the charge in your request so we can check the provider's terms and the project agreement.",
          ],
          [
            "Request a review",
            "Contact AqarCode with the project name, invoice or charge reference and the reason for your request. Do not send payment card details. [To confirm: request window, review time and method and timing of an approved refund.]",
          ],
          [
            "Existing rights",
            "This draft does not determine eligibility or limit any rights that cannot be waived under applicable law.",
          ],
        ],
      },
      cookies: {
        title: "Cookie policy",
        intro: "Cookies and similar browser storage on the AqarCode site.",
        sections: [
          [
            "Browser preferences",
            "The site saves your theme in local storage under theme. It saves your consent choice, with a timestamp and version, under aq_consent. These entries are not cookies and remain in the browser until cleared or replaced.",
          ],
          [
            "Staff sign-in",
            "The staff dashboard uses an authentication cookie named aq_admin_session after sign-in. It is not used for ordinary public browsing. Its configured lifetime is up to 30 days, and signing out clears the cookie.",
          ],
          [
            "Analytics and provider storage",
            "The settings can record an analytics preference. Saving that preference is not itself a visit measurement. [Before approval: verify the deployed site for analytics scripts or other provider-set cookies and document their purpose and expiry.]",
          ],
          [
            "Change your settings",
            "Use the cookie settings control on this page or in the footer to change your choice. You can also clear cookies and local storage in your browser; this resets saved preferences and may sign staff out.",
          ],
        ],
      },
      support: {
        title: "Support and fixes after delivery",
        intro: "How to report a problem, and how we distinguish a fix from a new request.",
        sections: [
          [
            "What counts as a bug",
            "A bug is a reproducible failure of a delivered feature to behave as described in the agreed scope or acceptance criteria, in a supported setup. Example: a listing filter documented in the handover returns the wrong results for valid data.",
          ],
          [
            "What counts as a change",
            "New screens, design changes after approval, new property fields or integrations, and changes required by new vendor rules are requests to assess separately. We should agree scope, cost and timing before starting additional work.",
          ],
          [
            "What support includes",
            "The written agreement should say which delivered features and environments are covered, when the support period starts, and who handles maintenance, updates and provider outages. [To agree: included fixes, exclusions, support duration and any ongoing maintenance fee.]",
          ],
          [
            "How and when we respond",
            "Send the page URL, what you expected, what happened and how to reproduce it. Include a screenshot only if it contains no sensitive information. [To agree: support hours and time zone, first-response target in business days and urgent escalation route.] A first response is not a promise of a fix by that time.",
          ],
        ],
      },
      faq: {
        title: "Frequently asked questions",
        intro: "Common questions about working with AqarCode.",
        sections: [
          [
            "Which plan fits my project?",
            "Starter is for a bilingual business site. Mid adds content management and editable pages. Expanded adds a scoped searchable catalogue and enquiry routing. Custom is for a platform or workflow that needs a written scope. See Pricing for the current plans.",
          ],
          [
            "How long does a project take?",
            "The delivery estimate depends on scope, the required content and access, and review time. It is confirmed in the written proposal before work begins.",
          ],
          [
            "What do I pay to run the site?",
            "The development fee is separate from recurring operating costs. Your project proposal should identify any required hosting, domain renewal, subscriptions and usage-based charges before you commit.",
          ],
          [
            "Whose name is the domain in?",
            "The domain is registered in your name. Hosting and other providers can be on your account or AqarCode's, depending on what you agree.",
          ],
          [
            "What if something breaks or I need a change?",
            "Contact support with the steps to reproduce the issue. We check it against the agreed scope. A new feature or revision to the agreed scope is a separate change request.",
          ],
        ],
      },
    },
  },
  ar: {
    label: "المساعدة والسياسات",
    draft: "مسودة بانتظار المراجعة القانونية",
    notice:
      "هذه الصفحة مسودة وليست سياسة نهائية أو عقدًا. البنود بين الأقواس لم تُحسم بعد. تُعتمد الشروط المتفق عليها كتابيًا قبل بدء المشروع.",
    contact: "تواصل مع عقار كود",
    settings: "افتح إعدادات ملفات الارتباط",
    pages: {
      terms: {
        title: "الشروط والأحكام",
        intro: "مسودة شروط لمشاريع تطوير المواقع والبرمجيات لدى عقار كود.",
        sections: [
          [
            "نطاق العمل والموافقة",
            "يحدد عرض العمل المكتوب ما سيتم تسليمه، وما هو خارج النطاق، والمتطلبات، والسعر ومعايير القبول. يُتفق كتابيًا على أي تعديل في النطاق أو التكلفة أو الجدول قبل البدء في العمل الإضافي.",
          ],
          [
            "رسوم التطوير وتكاليف التشغيل",
            "تُدفع تكلفة التطوير مرة واحدة. تكاليف التشغيل مثل الاستضافة واشتراكات المزوّدين منفصلة. يمكن للعميل اختيار حسابه لدى المزوّد أو حساب عقار كود. يُسجَّل النطاق باسم العميل، ويحدد العرض من يدفع لكل مزوّد ومن يتولى التجديد وكيف تُسلّم الصلاحيات.",
          ],
          [
            "التسليم والقبول",
            "تعتمد مدة التسليم المتوقعة على النطاق المتفق عليه وتوفير المحتوى والموافقات والصلاحيات المطلوبة. [يُتفق عليه: مراحل التسليم وآلية القبول وجدول الدفعات.]",
          ],
          [
            "الملكية والتراخيص",
            "يوضح العرض ما يُسلّم من أكواد ومحتوى وصلاحيات ووثائق بحسب النطاق، ويميّز مواد العميل والأدوات الموجودة مسبقًا وتراخيص الأطراف الخارجية. [يُتفق عليه: شروط نقل حقوق الملكية الفكرية أو الترخيص.]",
          ],
          [
            "بنود للمراجعة القانونية",
            "[للتأكيد: الجهة المتعاقدة وعنوانها المسجل والقانون المطبّق وآلية حل النزاعات والسرية والإلغاء وحدود المسؤولية.]",
          ],
        ],
      },
      privacy: {
        title: "سياسة الخصوصية",
        intro: "ما يجمعه موقع عقار كود عند استخدام نموذج التواصل، والبنود التي تحتاج إلى تأكيد.",
        sections: [
          [
            "بيانات نموذج التواصل",
            "يطلب النموذج اسمك وبريدك الإلكتروني ورسالتك. رقم الهاتف والموضوع اختياريان. يسجل الطلب لغة الموقع والصفحة التي أُرسل منها، وقد يسجل الخادم مع الرسالة معرّف المتصفح التقني (User-Agent).",
          ],
          [
            "استخدام بيانات الاستفسار",
            "يخزّن الموقع الطلبات ليتمكن المسؤولون المصرّح لهم من مراجعتها والرد عليها. لا ترسل كلمات مرور أو بيانات دفع أو معلومات شخصية عن عملاء أو مستأجرين عبر النموذج.",
          ],
          [
            "المزوّدون والروابط الخارجية",
            "الروابط إلى واتساب أو مواقع المشاريع تنقلك إلى خدمات لها إشعارات خصوصية مستقلة. [للتأكيد: مزوّدو الاستضافة وقاعدة البيانات ومواقع معالجة البيانات وأي عمليات نقل وضماناتها.]",
          ],
          [
            "الاحتفاظ بالبيانات وطلبات الخصوصية",
            "استخدم صفحة التواصل للاستفسار عن البيانات التي أرسلتها أو طلب تصحيحها أو حذفها. [للتأكيد: الجهة المسؤولة عن البيانات، وجهة التواصل للخصوصية، ومدد الاحتفاظ، والأسس النظامية عند انطباقها، والحقوق وآليات الشكوى.]",
          ],
          [
            "بيانات مشاريع العملاء",
            "تخص هذه المسودة موقع عقار كود. تُحدد معالجة البيانات الشخصية في منصة عقارية أو نظام حجز أو غيره في اتفاق المشروع. [يُتفق عليه: المسؤوليات وشروط المعالجة وإعادة البيانات أو حذفها عند التسليم.]",
          ],
        ],
      },
      refunds: {
        title: "سياسة الاسترداد والإلغاء",
        intro: "طريقة طلب مراجعة استرداد أو إلغاء لمشروع أو لرسم من أحد المزوّدين.",
        sections: [
          [
            "تكلفة تطوير المشروع",
            "تكلفة التطوير تُدفع مرة واحدة. يُراجع طلب الإلغاء أو الاسترداد وفق الاتفاق الموقّع والمرحلة التي وصل إليها العمل. [يُتفق عليه: شروط الاسترداد قبل البدء، وتسوية المراحل المنجزة والدفعات المقدّمة، وأي رسوم إلغاء.]",
          ],
          [
            "تكاليف التشغيل والأطراف الخارجية",
            "الاستضافة والاشتراكات ورسوم المزوّدين منفصلة. إذا دفعت للمزوّد مباشرةً، راجع شروطه للإلغاء والاسترداد. وإذا رتّب عقار كود الخدمة، اذكر الرسوم المعنية لنراجع شروط المزوّد واتفاق المشروع.",
          ],
          [
            "طلب المراجعة",
            "تواصل مع عقار كود وأرسل اسم المشروع ومرجع الفاتورة أو الدفعة وسبب الطلب. لا ترسل بيانات بطاقة الدفع. [للتأكيد: مهلة تقديم الطلب، ومدة المراجعة، وطريقة ووقت إعادة المبلغ عند الموافقة.]",
          ],
          [
            "الحقوق القائمة",
            "لا تحدد هذه المسودة استحقاق الاسترداد، ولا تحد من أي حقوق لا يجوز التنازل عنها بموجب القانون المطبّق.",
          ],
        ],
      },
      cookies: {
        title: "سياسة ملفات الارتباط",
        intro: "ملفات الارتباط ووسائل التخزين المشابهة في متصفحك عند استخدام موقع عقار كود.",
        sections: [
          [
            "تفضيلات المتصفح",
            "يحفظ الموقع المظهر في التخزين المحلي باسم theme، ويحفظ اختيار الموافقة مع الوقت ورقم الإصدار باسم aq_consent. هذه البيانات ليست ملفات ارتباط وتبقى في المتصفح إلى أن تُحذف أو تُستبدل.",
          ],
          [
            "دخول فريق العمل",
            "تستخدم لوحة الفريق ملف ارتباط باسم aq_admin_session بعد تسجيل الدخول. لا يُستخدم في التصفح العام. مدة الملف المضبوطة تصل إلى ٣٠ يومًا، ويُحذف عند تسجيل الخروج.",
          ],
          [
            "التحليلات وتخزين المزوّدين",
            "يمكن للإعدادات حفظ تفضيلك للتحليلات. حفظ الاختيار بحد ذاته لا يقيس الزيارات. [قبل الاعتماد: فحص الموقع المنشور للتأكد من أدوات التحليلات وملفات الارتباط التي يضيفها المزوّدون وتوثيق أغراضها ومددها.]",
          ],
          [
            "تغيير الإعدادات",
            "يمكنك تغيير اختيارك من إعدادات ملفات الارتباط هنا أو أسفل الموقع. ويمكنك أيضًا مسح ملفات الارتباط والتخزين المحلي من متصفحك؛ هذا يعيد ضبط التفضيلات وقد يسجّل خروج أعضاء الفريق.",
          ],
        ],
      },
      support: {
        title: "الدعم والإصلاحات بعد التسليم",
        intro: "كيف تبلغ عن مشكلة، وكيف نفرق بين إصلاح عطل وطلب جديد.",
        sections: [
          [
            "متى تُعد المشكلة عطلًا؟",
            "العطل هو خلل يمكن تكراره في ميزة مسلّمة لا تعمل كما هو موضح في النطاق أو معايير القبول المتفق عليها ضمن بيئة مدعومة. مثال: فلتر عقاري موثّق يُظهر نتائج خاطئة رغم صحة البيانات.",
          ],
          [
            "متى يكون الطلب تغييرًا؟",
            "الشاشات الجديدة وتعديل التصميم بعد اعتماده وإضافة حقول أو خدمات ربط، والتعديلات الناتجة عن تغيّر شروط المزوّد، أمور تُقيّم منفصلة. يُتفق على النطاق والتكلفة والمدة قبل البدء في العمل الإضافي.",
          ],
          [
            "ما الذي يشمله الدعم؟",
            "يحدد الاتفاق المكتوب الميزات والبيئات المشمولة وموعد بدء الدعم ومن يتابع الصيانة والتحديثات وانقطاعات المزوّدين. [يُتفق عليه: الإصلاحات المشمولة والاستثناءات ومدة الدعم ورسوم الصيانة المستمرة إن وجدت.]",
          ],
          [
            "طريقة الإبلاغ ومدة الرد",
            "أرسل رابط الصفحة والنتيجة المتوقعة وما حدث وخطوات تكرار المشكلة. لا تُرفق صورة فيها معلومات حساسة. [يُتفق عليه: ساعات الدعم والمنطقة الزمنية والمدة المستهدفة للرد الأول بأيام العمل وطريقة تصعيد الحالات العاجلة.] وقت الرد الأول لا يحدد وقت اكتمال الإصلاح.",
          ],
        ],
      },
      faq: {
        title: "الأسئلة الشائعة",
        intro: "إجابات عن الأسئلة الشائعة قبل العمل مع عقار كود.",
        sections: [
          [
            "كيف أختار الخطة المناسبة؟",
            "البداية لموقع أعمال ثنائي اللغة. المتوسطة تضيف إدارة المحتوى وتعديل الصفحات. المتوسعة تضيف كتالوجًا قابلًا للبحث وتوجيه الاستفسارات حسب النطاق. المخصصة لمنصة أو مسار عمل يحتاج إلى نطاق مكتوب. راجع صفحة الأسعار للخطط الحالية.",
          ],
          [
            "كم يستغرق المشروع؟",
            "تعتمد مدة التسليم المتوقعة على نطاق العمل وتوفّر المحتوى والصلاحيات ووقت المراجعة. تُحدَّد المدة في العرض المكتوب قبل البدء.",
          ],
          [
            "ما تكلفة تشغيل الموقع؟",
            "رسوم التطوير منفصلة عن تكاليف التشغيل المستمرة. يوضح عرض المشروع ما يلزم من استضافة وتجديد النطاق والاشتراكات ورسوم الاستخدام قبل الاتفاق.",
          ],
          [
            "باسم من يُسجل الدومين؟",
            "يُسجّل باسمك. يمكن أن تكون الاستضافة وخدمات المزوّدين على حسابك أو حساب عقار كود، بحسب الاتفاق.",
          ],
          [
            "ماذا لو حصل عطل أو احتجت إلى تعديل؟",
            "تواصل مع الدعم واذكر خطوات تكرار المشكلة. نراجعها مقارنةً بالنطاق المتفق عليه. إضافة ميزة أو تعديل النطاق يُراجع كطلب تغيير منفصل.",
          ],
        ],
      },
    },
  },
};
