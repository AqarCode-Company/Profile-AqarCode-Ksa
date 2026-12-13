import type { Dictionary } from "../en";

export const impact: Dictionary["impact"] = {
  label: "الأثر بالأرقام",
  stats: [
    {
      value: "{years}+",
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
};
