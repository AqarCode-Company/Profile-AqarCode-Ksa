import {
  Building2,
  Film,
  Inbox,
  LayoutDashboard,
  Layers,
  ScrollText,
  Sparkles,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  readonly href: string;
  readonly label: string;
  readonly description: string;
  readonly icon: LucideIcon;
}

/** The dashboard's five rooms, in the order they are read. */
export const navItems: readonly NavItem[] = [
  {
    href: "/overview",
    label: "نظرة عامة",
    description: "ملخص سريع لما يحدث على الموقع.",
    icon: LayoutDashboard,
  },
  {
    href: "/projects",
    label: "المشاريع",
    description: "أضف مشروعًا أو عدّل المحتوى بالعربي والإنجليزي.",
    icon: Building2,
  },
  {
    href: "/tech",
    label: "التقنيات",
    description: "قسم الستاك اللي بيظهر في الرئيسية.",
    icon: Layers,
  },
  {
    href: "/services",
    label: "الخدمات",
    description: "كتالوج الخدمات اللي بيظهر في صفحة الخدمات، بالعربي والإنجليزي.",
    icon: Sparkles,
  },
  {
    href: "/plans",
    label: "الخطط",
    description: "جدول الأسعار: الأسعار التلاتة والكلام، بالعربي والإنجليزي.",
    icon: Layers,
  },
  {
    href: "/contact-details",
    label: "بيانات التواصل",
    description: "الإيميل والتليفون واللينكات اللي صفحة التواصل بتعرضها.",
    icon: Inbox,
  },
  {
    href: "/storyboard",
    label: "الستوري بورد",
    description: "لقطات صفحة «عنّي»: القطاعات والمشاريع والتقنيات.",
    icon: Film,
  },
  {
    href: "/messages",
    label: "الرسائل",
    description: "كل ما وصلك من فورم التواصل.",
    icon: Inbox,
  },
  {
    href: "/users",
    label: "الفريق",
    description: "من يدخل اللوحة وبأي صلاحية.",
    icon: Users,
  },
  {
    href: "/audit",
    label: "سجل النشاط",
    description: "كل تغيير، بمن ومتى.",
    icon: ScrollText,
  },
];

/** The section a path belongs to; the longest matching href wins. */
export function sectionFor(pathname: string): NavItem | undefined {
  return navItems
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
