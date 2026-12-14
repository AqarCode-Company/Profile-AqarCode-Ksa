import type {
  AdminProjectStatus,
  AdminRole,
  ContactStatus,
  ProjectCategorySlug,
} from "@ms-realestate/contracts";

/** Every word the dashboard shows, in one place, in Arabic. */

export const roleLabel: Record<AdminRole, string> = {
  OWNER: "مالك",
  EDITOR: "محرّر",
};

export const projectStatusLabel: Record<AdminProjectStatus, string> = {
  PUBLISHED: "منشور",
  DRAFT: "مسودة",
};

export const contactStatusLabel: Record<ContactStatus, string> = {
  NEW: "جديدة",
  READ: "مقروءة",
  REPLIED: "تم الرد",
  ARCHIVED: "مؤرشفة",
};

export const categoryLabel: Record<ProjectCategorySlug, string> = {
  hotels: "فنادق",
  travel: "سفر",
  "real-estate": "عقارات",
  services: "خدمات",
  accessories: "إكسسوارات",
};

export const entityLabel: Record<string, string> = {
  Project: "مشروع",
  ContactMessage: "رسالة",
  AdminUser: "عضو",
  TechGroup: "مجموعة تقنيات",
};

const actionLabels: Record<string, string> = {
  "admin.login": "تسجيل دخول",
  "admin.logout": "تسجيل خروج",
  "admin.login_failed": "محاولة دخول فاشلة",
  "admin.create": "إضافة عضو",
  "admin.update": "تعديل عضو",
  "admin.password": "تغيير كلمة مرور",
  "admin.delete": "حذف عضو",
  "project.create": "إضافة مشروع",
  "project.update": "تعديل مشروع",
  "project.status": "تغيير حالة النشر",
  "project.delete": "حذف مشروع",
  "tech.create": "إضافة مجموعة تقنيات",
  "tech.update": "تعديل مجموعة تقنيات",
  "tech.delete": "حذف مجموعة تقنيات",
  "message.status": "تغيير حالة رسالة",
};

export function actionLabel(action: string): string {
  return actionLabels[action] ?? action;
}

/** What a refusal from the API means, in the reader's language. */
const errors: Record<string, string> = {
  audience_required: "«لمين الخدمة» مطلوب بالعربي والإنجليزي قبل النشر.",
  process_required: "خطوات الشغل مطلوبة بالعربي والإنجليزي قبل النشر.",
  deliverables_required: "قائمة اللي بتسلّمه مطلوبة بالعربي والإنجليزي قبل النشر.",
  title_too_long: "العنوان أطول من الحد.",
  audience_too_long: "«لمين الخدمة» أطول من الحد.",
  process_too_long: "خطوات الشغل أطول من الحد.",
  deliverables_too_long: "قائمة اللي بتسلّمه أطول من الحد.",
  request_rejected: "الطلب جاي من صفحة تانية، فاترفض. افتح اللوحة من عنوانها وجرّب تاني.",
  unreachable: "تعذّر الوصول إلى الـAPI. تأكد من إعداد API_BASE_URL ومن أن الخدمة تعمل.",
  not_signed_in: "انتهت الجلسة. سجّل الدخول من جديد.",
  forbidden: "صلاحيتك لا تسمح بهذا الإجراء.",
  invalid_credentials: "البريد أو كلمة المرور غير صحيحة.",
  too_many_attempts: "محاولات كثيرة. استنى شوية وجرّب تاني.",
  credentials_required: "اكتب البريد وكلمة المرور.",
  not_found: "الحاجة دي مش موجودة خلاص.",
  slug_required: "الـslug مطلوب.",
  slug_invalid: "الـslug بحروف إنجليزي صغيرة وأرقام وشرطات بس.",
  slug_taken: "الـslug ده مستخدم في مشروع تاني.",
  title_required: "العنوان مطلوب بالعربي والإنجليزي، وبحد أقصى ١٦٠ حرف.",
  summary_required: "الملخص مطلوب بالعربي والإنجليزي، وبحد أقصى ٦٠٠ حرف.",
  category_invalid: "التصنيف أو الحالة غير صحيحة.",
  cover_required: "صورة الغلاف مطلوبة.",
  cover_invalid: "اكتب مسارًا محليًا صالحًا يبدأ بـ/ أو رابط صورة يبدأ بـ http:// أو https://.",
  url_invalid: "استخدم رابطًا صالحًا يبدأ بـ http:// أو https://، أو اترك الحقل فارغًا.",
  description_too_long: "الوصف أطول من الحد المسموح (٨٠٠٠ حرف).",
  stack_invalid: "التقنيات لا تزيد عن ٢٤ عنصرًا، واسم كل تقنية لا يزيد عن ٤٠ حرفًا.",
  sort_order_invalid: "الترتيب لازم يكون رقم.",
  status_invalid: "حالة الرسالة غير صحيحة.",
  version_invalid: "الإصدار طويل جدًا (٢٠ حرف بحد أقصى).",
  component_invalid: "مكوّن ناقص: الاسم والوصف مطلوبين لكل مكوّن، والحد ٢٠ مكوّن.",
  relation_invalid: "قائمة المشاريع المرتبطة غير صحيحة.",
  relation_self: "مش هتربط المشروع بنفسه.",
  relation_missing: "في مشروع مرتبط مش موجود في الكتالوج.",
  description_required: "العنوان والوصف مطلوبين بالعربي والإنجليزي.",
  item_invalid: "تقنية ناقصة الاسم، أو العدد تعدّى الحد.",
  icon_invalid: "مفتاح الأيقونة طويل.",
  email_invalid: "البريد الإلكتروني غير صحيح.",
  email_taken: "البريد ده مسجّل بعضو تاني.",
  name_required: "الاسم مطلوب.",
  password_short: "كلمة المرور لازم ١٠ حروف على الأقل.",
  role_invalid: "الصلاحية غير صحيحة.",
  last_owner: "لازم يفضل مالك واحد على الأقل.",
  self_delete: "مش هتقدر تحذف حسابك إنت.",
  self_demote: "مش هتقدر تغيّر صلاحيتك إنت.",
  owner_approval_required:
    "الأسعار دي مش معتمدة من المالك. المالك بس اللي ينشر تغيير سعر، وأي تعديل سعر على خطة منشورة بيشيلها من الموقع.",
  availability_required: "سطر الرد مطلوب بالعربي والإنجليزي.",
  phone_invalid: "رقم التليفون لازم يكون فيه سبع أرقام على الأقل.",
  phone_link_invalid: "لينك التليفون لازم يبدأ بـ tel: وبعده الرقم.",
  whatsapp_link_invalid: "لينك واتساب لازم يكون عنوان https كامل.",
  linkedin_link_invalid: "لينك لينكدإن لازم يكون عنوان https كامل.",
  github_link_invalid: "لينك جيتهب لازم يكون عنوان https كامل.",
  price_invalid: "السعر لازم يكون رقم صحيح غير سالب.",
  features_required: "قائمة اللي بتشمله الخطة مطلوبة بالعربي والإنجليزي.",
  price_required: "الأسعار التلاتة لازم تكون أكبر من صفر.",
};

export function errorLabel(code: string | null | undefined): string {
  if (!code) return "حصل خطأ غير متوقع.";
  return errors[code] ?? `حصل خطأ: ${code}`;
}
