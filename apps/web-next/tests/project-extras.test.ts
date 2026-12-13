import { describe, expect, test } from "bun:test";

import { mapComponents, mapRelations } from "@/lib/published-projects";

const componentRows = [
  {
    nameEn: "Booking engine",
    nameAr: "محرك الحجز",
    descriptionEn: "Room availability and rates per night.",
    descriptionAr: "الغرف المتاحة والأسعار لكل ليلة.",
    tech: ["Next.js", "Prisma"],
  },
  {
    nameEn: "Staff dashboard",
    nameAr: "",
    descriptionEn: "Rates, guests and bookings in one place.",
    descriptionAr: "الأسعار والضيوف والحجوزات في مكان واحد.",
    tech: null,
  },
  { nameEn: "", nameAr: "", descriptionEn: "no name", descriptionAr: "", tech: [] },
];

const relationRows = [
  {
    slug: "stayro",
    titleEn: "Stayro",
    titleAr: "ستايرو",
    summaryEn: "Saudi stays search.",
    summaryAr: "بحث الإقامات في السعودية.",
    coverImage: "/images/stayro.webp",
    secondaryImage: null,
    version: null,
    labelEn: "Same stack",
    labelAr: "نفس التقنيات",
  },
  {
    slug: "dahab-hostel",
    titleEn: "Dahab Hostel",
    titleAr: "دهب هوستل",
    summaryEn: "Hostel in Cairo.",
    summaryAr: "هوستل في القاهرة.",
    coverImage: "/images/dahab.webp",
    secondaryImage: "/images/dahab-2.webp",
    version: "v2",
    labelEn: null,
    labelAr: null,
  },
];

describe("project components", () => {
  test("keeps the dashboard's order and drops rows with no name", () => {
    const components = mapComponents(componentRows, "en");
    expect(components.map((component) => component.name)).toEqual([
      "Booking engine",
      "Staff dashboard",
    ]);
    expect(components[1]?.tech).toEqual([]);
  });

  test("reads Arabic and falls back to English when an Arabic field is blank", () => {
    const components = mapComponents(componentRows, "ar");
    expect(components[0]?.name).toBe("محرك الحجز");
    expect(components[1]?.name).toBe("Staff dashboard");
    expect(components[1]?.description).toBe("الأسعار والضيوف والحجوزات في مكان واحد.");
  });
});

describe("related projects", () => {
  test("defaults a missing version and keeps a missing label null", () => {
    const related = mapRelations(relationRows, "en");
    expect(related[0]).toMatchObject({ slug: "stayro", version: "v1", label: "Same stack" });
    expect(related[1]).toMatchObject({ slug: "dahab-hostel", version: "v2", label: null });
  });

  test("uses the locale's label and copy", () => {
    const related = mapRelations(relationRows, "ar");
    expect(related[0]?.label).toBe("نفس التقنيات");
    expect(related[0]?.title).toBe("ستايرو");
    expect(related[1]?.label).toBe(null);
  });
});
