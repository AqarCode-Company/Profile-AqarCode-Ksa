import { cookies } from "next/headers";

export const SESSION_COOKIE = "aq_admin_token";

/** The API base URL; the dashboard never talks to the database. */
export function apiBase(): string {
  return process.env["API_BASE_URL"] ?? "http://127.0.0.1:3002";
}

/** The bearer token from the httpOnly cookie, or null. Server-only. */
export async function sessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

export interface ApiResult<T> {
  readonly ok: boolean;
  readonly status: number;
  readonly data: T | null;
}

/** One place that knows how the API answers and how the token travels. */
export async function apiFetch<T>(
  path: string,
  init: RequestInit & { token?: string | null } = {},
): Promise<ApiResult<T>> {
  const { token, headers, ...rest } = init;
  const response = await fetch(`${apiBase()}${path}`, {
    ...rest,
    cache: "no-store",
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const data = (await response.json().catch(() => null)) as T | null;
  return { ok: response.ok, status: response.status, data };
}
