import { Body, Controller, HttpCode, Post, Res } from "@nestjs/common";
import type { Response } from "express";

import { RateLimit } from "../rate-limit/rate-limit.guard";
import { parseContactPayload } from "./contact-input";
import { ContactService } from "./contact.service";

const MAX_BODY_BYTES = 16 * 1024;

/** A cuid-shaped id for a submission that is deliberately not stored. */
function unsavedId(): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "c";
  for (let index = 0; index < 24; index += 1) {
    id += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return id;
}

@Controller("contact")
export class ContactController {
  constructor(private readonly contact: ContactService) {}

  /**
   * A rejected submission answers 400 with the contract's error code, never a stack trace.
   * Five submissions per ten minutes per client: enough for a person correcting a typo,
   * far short of what a form-filling script wants.
   */
  @Post()
  @HttpCode(201)
  @RateLimit({ limit: 5, windowMs: 10 * 60 * 1000 })
  async submit(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
    if (JSON.stringify(body ?? {}).length > MAX_BODY_BYTES) {
      res.status(413);
      return { ok: false, error: "payload_too_large" };
    }

    const parsed = parseContactPayload(body);
    if (!parsed.ok) {
      res.status(400);
      return { ok: false, error: parsed.error };
    }

    // A filled honeypot is answered exactly like a real submission and never written: no
    // row, no audit entry, and nothing in the response a bot can tell apart.
    if (parsed.honeypot) return { ok: true, id: unsavedId() };

    try {
      const id = await this.contact.create(parsed.value);
      return { ok: true, id };
    } catch {
      res.status(500);
      return { ok: false, error: "storage_failed" };
    }
  }
}
