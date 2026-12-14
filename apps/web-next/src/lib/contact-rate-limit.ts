import { createHash } from "node:crypto";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const MAX_KEYS = 10_000;

type Entry = { count: number; resetAt: number };

const rateLimitState = globalThis as typeof globalThis & {
  __legacyContactRateLimit?: Map<string, Entry>;
};
const entries = (rateLimitState.__legacyContactRateLimit ??= new Map());

function clientAddress(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = headers.get("x-real-ip")?.trim();
  return realIp || forwarded || "unknown";
}

/**
 * Per-process fallback while the legacy route remains live. This is not a shared
 * quota across serverless instances; production should move to the API limiter.
 */
export function consumeContactSubmission(headers: Headers, now = Date.now()) {
  const addressHash = createHash("sha256").update(clientAddress(headers)).digest("hex");
  let entry = entries.get(addressHash);

  if (!entry || entry.resetAt <= now) {
    if (entries.size >= MAX_KEYS) {
      for (const [key, value] of entries) {
        if (value.resetAt <= now) entries.delete(key);
      }
      if (entries.size >= MAX_KEYS) {
        const oldestKey = entries.keys().next().value as string | undefined;
        if (oldestKey) entries.delete(oldestKey);
      }
    }
    entry = { count: 0, resetAt: now + WINDOW_MS };
    entries.set(addressHash, entry);
  }

  if (entry.count >= MAX_REQUESTS) {
    return {
      allowed: false as const,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true as const };
}
