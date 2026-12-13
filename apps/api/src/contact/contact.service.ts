import { Injectable } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";
import type { ContactInput } from "./contact-input";

@Injectable()
export class ContactService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: ContactInput): Promise<string> {
    const created = await this.prisma.contactMessage.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone,
        subject: input.subject,
        message: input.message,
        locale: input.locale,
        sourcePage: input.sourcePage,
      },
      select: { id: true },
    });
    return created.id;
  }
}
