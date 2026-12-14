import { cookies } from "next/headers";

import { SESSION_COOKIE } from "./session-cookie";

export { SESSION_COOKIE };

/** Where the API lives. The dashboard never talks to the database. */
export function apiBase(): string {
  const base = process.env["API_BASE_URL"] ?? "http://127.0.0.1:3002";
  return base.replace(/\/+$/, "");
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
  /** `unreachable` when the request never got an answer at all. */
  readonly failure: string | null;
}

/** One place that knows how the API answers and how the token travels. */
export async function apiFetch<T>(
  path: string,
  init: RequestInit & { token?: string | null } = {},
): Promise<ApiResult<T>> {
  const { token, headers, ...rest } = init;

  let response: Response;
  try {
    response = await fetch(`${apiBase()}${path}`, {
      ...rest,
      cache: "no-store",
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
  } catch {
    return { ok: false, status: 0, data: null, failure: "unreachable" };
  }

  const data = (await response.json().catch(() => null)) as T | null;
  const error = (data as { error?: string } | null)?.error ?? null;

  return {
    ok: response.ok,
    status: response.status,
    data,
    failure: response.ok ? null : (error ?? `http_${response.status}`),
  };
}
