/**
 * Who is allowed to invoke a dashboard Server Action.
 *
 * Next.js already checks a Server Action's `Origin` against the request's `Host` and refuses
 * a mismatch. This is the same check, written here and asserted by a test, so the protection
 * belongs to this repository rather than to a framework default that a config change could
 * quietly relax. It is the second lock, not a replacement for the first.
 */

/**
 * A browser sends `Origin` on every POST, and it has to name the host the request arrived at,
 * over HTTPS. Plain HTTP is accepted only for a local development host, where there is no
 * transport to protect and browsers still treat the origin as trustworthy.
 */
export function isSameOrigin(
  origin: string | null | undefined,
  host: string | null | undefined,
): boolean {
  if (!origin || !host) return false;
  if (origin === "null") return false;

  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    return false;
  }

  if (parsed.host !== host) return false;

  const localHost =
    host === "localhost" || host.startsWith("localhost:") || host.startsWith("127.0.0.1");
  return parsed.protocol === "https:" || localHost;
}
