/** Shared rules for the sign-in form, applied on the server before any lookup. */

export const MAX_EMAIL_LENGTH = 254;
export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 200;

const EMAIL_SHAPE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export type Credentials = { email: string; password: string };

/** Trim and lower-case an address; returns "" when the input is not usable. */
export function normalizeEmail(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const email = raw.trim().toLowerCase();
  if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_SHAPE.test(email)) return "";
  return email;
}

/**
 * Validate a sign-in submission. Returns the normalized credentials or an error.
 * The client form's type=email and required attributes do not protect a Server
 * Action that is invoked directly, so the same rules run here.
 */
export function validateCredentials(
  rawEmail: unknown,
  rawPassword: unknown,
): { ok: true; credentials: Credentials } | { ok: false; error: string } {
  const email = normalizeEmail(rawEmail);
  if (!email) return { ok: false, error: "Enter a valid email address." };

  const password = typeof rawPassword === "string" ? rawPassword : "";
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` };
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return { ok: false, error: `Password must be at most ${MAX_PASSWORD_LENGTH} characters.` };
  }

  return { ok: true, credentials: { email, password } };
}
