import { apiBaseUrl } from "./projects-source";

/**
 * Which path the public site's content reads take.
 *
 * Same switch as the project reads: `PUBLIC_DATA_SOURCE=api` sends them through `apps/api`,
 * anything else - including unset - keeps the direct Prisma read the site has always done.
 * The two paths return the same shapes, so a page does not know which one answered.
 */
export type ContentSource = "prisma" | "api";

export function contentSource(): ContentSource {
  return process.env["PUBLIC_DATA_SOURCE"] === "api" ? "api" : "prisma";
}

/** A read that could not be answered. Callers already treat that as "use the code copy". */
export class ContentApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContentApiError";
  }
}

/** One JSON read from the API. Throws `ContentApiError` rather than returning a half answer. */
export async function fetchContentJson<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}${path}`, {
      cache: "no-store",
      headers: { accept: "application/json" },
    });
  } catch (error) {
    throw new ContentApiError(`${path} could not be reached: ${(error as Error).message}`);
  }
  if (!response.ok) throw new ContentApiError(`${path} answered ${response.status}`);
  return (await response.json()) as T;
}

/** One JSON post to the API. Throws `ContentApiError` on a non-2xx answer. */
export async function postContentJson<T>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}${path}`, {
      method: "POST",
      cache: "no-store",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(body),
    });
  } catch (error) {
    throw new ContentApiError(`${path} could not be reached: ${(error as Error).message}`);
  }
  if (!response.ok) throw new ContentApiError(`${path} answered ${response.status}`);
  return (await response.json()) as T;
}

/** Trimmed text, or null when it is missing or blank - the rule every read here applies. */
export function cleanText(value: string | null | undefined): string | null {
  return value && value.trim() ? value.trim() : null;
}
