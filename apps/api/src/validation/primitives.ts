/**
 * The primitives every request parser uses.
 *
 * Four input modules - admin resources, story chapters, technology groups and contact intake -
 * each grew their own copy of `text()`, and two of them their own slug and sort-order rules.
 * They agreed by accident. These are the versions the parsers now share, so a change to what
 * "a trimmed string" or "a whole number in range" means happens once.
 */

/** A trimmed string, or empty. Never throws, never returns null: the caller decides emptiness. */
export function text(raw: unknown): string {
  return typeof raw === "string" ? raw.trim() : "";
}

/** One of a fixed set, or null. Comparison is exact, after trimming. */
export function oneOf<T extends string>(raw: unknown, allowed: readonly T[]): T | null {
  const value = text(raw);
  return (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

/** Longer than the limit. Kept separate so a caller reads as a sentence. */
export function tooLong(value: string, max: number): boolean {
  return value.length > max;
}

const SLUG_SHAPE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * A URL slug: lower-cased, hyphen-separated, no longer than `max`. The length differs by
 * resource (projects allow longer than story chapters), so it is a parameter rather than a
 * constant - but the shape is the same everywhere, which is the part that was drifting.
 */
export function slugOf(raw: unknown, max: number): string | null {
  const value = text(raw).toLowerCase();
  return SLUG_SHAPE.test(value) && value.length <= max ? value : null;
}

/** A sort order: a whole number within ±100000, or null. */
export function wholeNumber(raw: unknown): number | null {
  const value = typeof raw === "number" ? raw : Number.parseInt(text(raw), 10);
  if (!Number.isFinite(value) || Math.abs(value) > 100000) return null;
  return Math.trunc(value);
}

/** A four-digit year as a label, or null when empty. `false` means present but wrong. */
export function yearLabel(raw: unknown): string | null | false {
  const value = text(raw);
  if (!value) return null;
  return /^\d{4}$/.test(value) ? value : false;
}

/**
 * A list of short strings from an array, a comma/newline separated string, or a JSON array.
 * Trimmed, de-duplicated, and refused when longer than `max`.
 */
export function stringList(raw: unknown, max: number): string[] | null {
  if (raw === undefined || raw === null) return [];
  let value: unknown = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.includes("[")) {
      try {
        value = JSON.parse(trimmed) as unknown;
      } catch {
        return null;
      }
    } else {
      value = trimmed.split(/[\n,]+/);
    }
  }
  if (!Array.isArray(value)) return null;
  const parsed = value.map((item) => text(item)).filter(Boolean);
  if (parsed.length > max) return null;
  return [...new Set(parsed)];
}
