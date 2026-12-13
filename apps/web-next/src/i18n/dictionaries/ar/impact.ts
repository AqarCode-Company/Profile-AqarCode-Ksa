import type { Dictionary } from "../en";

export const impact: Dictionary["impact"] = {
  label: "الأثر بالأرقام",
  stats: [
    {
      value: "4+",
      unit: "سنين",
      label: "بني أنظمة عقارية",
      note: "إعلانات · سمسرة · مباني ذكية",
    },
    {
      value: "300",
      unit: "%",
      label: "استعلامات أسرع بعد الضبط",
      note: "فهرسة SQL · تخزين Redis",
    },
    {
      value: "1,000",
      unit: "+",
      label: "نقطة إنترنت أشياء بتبث لحظي",
      note: "SignalR · تحديث تحت التانية",
    },
    {
      value: "0",
      unit: "تسريب",
      label: "بيانات مستأجرين متداخلة",
      note: "نطاق على مستوى الصف · صلاحيات هرمية",
    },
  ],
  marquee: [
    ".NET 8",
    "ASP.NET Core",
    "Next.js",
    "Angular",
    "Vue",
    "Express",
    "Prisma",
    "PostgreSQL",
    "SQL Server",
    "SignalR",
    "gRPC",
    "Redis",
    "Docker",
    "Azure DevOps",
    "Playwright",
  ],
};
