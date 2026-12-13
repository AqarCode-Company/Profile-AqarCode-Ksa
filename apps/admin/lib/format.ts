const dateTime = new Intl.DateTimeFormat("ar-EG", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Cairo",
  numberingSystem: "latn",
});

const dateOnly = new Intl.DateTimeFormat("ar-EG", {
  dateStyle: "medium",
  timeZone: "Africa/Cairo",
  numberingSystem: "latn",
});

const number = new Intl.NumberFormat("ar-EG", { numberingSystem: "latn" });

/** ISO strings travel from the API; every screen formats them the same way. */
export function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "—" : dateTime.format(parsed);
}

export function formatDate(value: string | null): string {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "—" : dateOnly.format(parsed);
}

export function formatNumber(value: number): string {
  return number.format(value);
}
