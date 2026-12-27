import { Injectable } from "@nestjs/common";
import type { TechGroupView } from "@ms-realestate/contracts";

import { PrismaService } from "../prisma/prisma.service";

/** The order is explicit, and a tie falls back to the English title so the page is stable. */
const groupOrder = [{ sortOrder: "asc" }, { titleEn: "asc" }] as const;
const itemOrder = [{ sortOrder: "asc" }, { name: "asc" }] as const;

@Injectable()
export class TechService {
  constructor(private readonly prisma: PrismaService) {}

  /** One locale, resolved here so the site never has to know both. */
  async list(locale: string | undefined): Promise<readonly TechGroupView[]> {
    const resolved = locale === "ar" ? "ar" : "en";
    const rows = await this.prisma.techGroup.findMany({
      orderBy: [...groupOrder],
      include: { items: { orderBy: [...itemOrder] } },
    });

    return rows.map((group) => ({
      id: group.id,
      title: resolved === "ar" ? group.titleAr : group.titleEn,
      description: resolved === "ar" ? group.descriptionAr : group.descriptionEn,
      items: group.items.map((item) => ({
        id: item.id,
        // The Arabic name wins when it is set, which is the rule the site's own read applies.
        name:
          resolved === "ar" && item.nameAr && item.nameAr.trim() ? item.nameAr.trim() : item.name,
        iconKey: item.iconKey,
        isOther: item.isOther,
      })),
    }));
  }
}
