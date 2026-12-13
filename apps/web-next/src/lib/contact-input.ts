/** Rules for the public contact form, applied on the server. */

export const MAX_NAME = 120;
export const MAX_EMAIL = 254;
export const MAX_PHONE = 40;
export const MAX_SUBJECT = 160;
export const MAX_MESSAGE = 5000;
export const MIN_MESSAGE = 10;

const EMAIL_SHAPE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export type ContactInput = {
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  locale: string;
  sourcePage: string | null;
};

export type ContactErrorCode =
  | "name_required"
  | "name_too_long"
  | "email_invalid"
  | "email_too_long"
  | "phone_too_long"
  | "subject_too_long"
  | "message_too_short"
  | "message_too_long"
  | "source_page_too_long";

export type ContactParse =
  | {
      ok: true;
      value: ContactInput;
    }
  | {
      ok: false;
      error: ContactErrorCode;
    };

function text(raw: unknown): string {
  return typeof raw === "string" ? raw.trim() : "";
}

function tooLong(value: string, max: number): boolean {
  return value.length > max;
}

/** Validate a contact submission; a filled honeypot is silently accepted. */
export function parseContactPayload(raw: unknown): ContactParse & { honeypot?: boolean } {
  const body = (raw ?? {}) as Record<string, unknown>;

  if (typeof body["honeypot"] === "string" && body["honeypot"].trim() !== "") {
    return { ok: true, honeypot: true, value: emptyInput() };
  }

  const name = text(body["name"]);
  if (!name) return { ok: false, error: "name_required" };
  if (tooLong(name, MAX_NAME)) return { ok: false, error: "name_too_long" };

  const email = text(body["email"]);
  if (tooLong(email, MAX_EMAIL)) return { ok: false, error: "email_too_long" };
  const normalizedEmail = email.toLowerCase();
  if (!normalizedEmail || !EMAIL_SHAPE.test(normalizedEmail)) {
    return { ok: false, error: "email_invalid" };
  }

  const phone = text(body["phone"]);
  if (tooLong(phone, MAX_PHONE)) return { ok: false, error: "phone_too_long" };

  const subject = text(body["subject"]);
  if (tooLong(subject, MAX_SUBJECT)) return { ok: false, error: "subject_too_long" };

  const message = text(body["message"]);
  if (message.length < MIN_MESSAGE) return { ok: false, error: "message_too_short" };
  if (tooLong(message, MAX_MESSAGE)) return { ok: false, error: "message_too_long" };

  const sourcePage = text(body["sourcePage"]);
  if (tooLong(sourcePage, 300)) return { ok: false, error: "source_page_too_long" };

  const locale = text(body["locale"]) === "ar" ? "ar" : "en";

  return {
    ok: true,
    value: {
      name,
      email: normalizedEmail,
      phone: phone || null,
      subject: subject || null,
      message,
      locale,
      sourcePage: sourcePage || null,
    },
  };
}

function emptyInput(): ContactInput {
  return {
    name: "",
    email: "",
    phone: null,
    subject: null,
    message: "",
    locale: "en",
    sourcePage: null,
  };
}
