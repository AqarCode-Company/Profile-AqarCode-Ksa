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

export type ContactParse = { ok: true; value: ContactInput } | { ok: false; error: string };

function text(raw: unknown, max: number): string {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, max);
}

/**
 * Validate a contact submission. `honeypot` is a field real people never fill;
 * when it carries anything the request is accepted silently by the caller.
 */
export function parseContactPayload(raw: unknown): ContactParse & { honeypot?: boolean } {
  const body = (raw ?? {}) as Record<string, unknown>;

  if (typeof body["honeypot"] === "string" && body["honeypot"].trim() !== "") {
    return { ok: true, honeypot: true, value: emptyInput() };
  }

  const name = text(body["name"], MAX_NAME);
  if (!name) return { ok: false, error: "Your name is required." };

  const email = text(body["email"], MAX_EMAIL).toLowerCase();
  if (!email || !EMAIL_SHAPE.test(email)) return { ok: false, error: "A valid email is required." };

  const message = text(body["message"], MAX_MESSAGE);
  if (message.length < MIN_MESSAGE) {
    return { ok: false, error: `Tell us a little more, at least ${MIN_MESSAGE} characters.` };
  }

  const locale = text(body["locale"], 5) === "ar" ? "ar" : "en";
  const phone = text(body["phone"], MAX_PHONE) || null;
  const subject = text(body["subject"], MAX_SUBJECT) || null;
  const sourcePage = text(body["sourcePage"], 300) || null;

  return { ok: true, value: { name, email, phone, subject, message, locale, sourcePage } };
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
