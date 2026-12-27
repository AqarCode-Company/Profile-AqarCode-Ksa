import { apiBaseUrl } from "./projects-source";

/**
 * The contact write, when `PUBLIC_DATA_SOURCE=api`.
 *
 * The page still posts to this site's own `/api/contact` route, which keeps its parsing, its
 * honeypot and its rate limit; only the insert moves. A failed call is reported, never
 * swallowed: the caller answers the visitor with the same `storage_failed` it answers today
 * when the database is down.
 */

export type ContactSubmission = {
  readonly name: string;
  readonly email: string;
  readonly phone: string | null;
  readonly subject: string | null;
  readonly message: string;
  readonly locale: string;
  readonly sourcePage: string | null;
};

export type ContactWriteResult =
  { readonly ok: true } | { readonly ok: false; readonly status: number; readonly error: string };

export async function submitContact(
  submission: ContactSubmission,
  headers: Headers,
): Promise<ContactWriteResult> {
  // The API counts submissions per client. Forwarding the visitor's own address keeps that
  // counter on the visitor rather than on this server, which every visitor shares.
  const visitor = headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}/contact`, {
      method: "POST",
      cache: "no-store",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
        ...(visitor ? { "x-forwarded-for": visitor } : {}),
        ...(headers.get("user-agent") ? { "user-agent": headers.get("user-agent") as string } : {}),
      },
      body: JSON.stringify(submission),
    });
  } catch (error) {
    return { ok: false, status: 0, error: (error as Error).message };
  }

  if (response.ok) return { ok: true };

  let error = `http_${response.status}`;
  try {
    const body = (await response.json()) as { error?: string };
    if (body.error) error = body.error;
  } catch {
    // A non-JSON body changes nothing: the status is the answer.
  }
  return { ok: false, status: response.status, error };
}
