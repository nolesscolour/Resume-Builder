// Dates are stored as "MM/YYYY" (month known) or "YYYY" (year only).
// Older saves hold free text, so parsing accepts the common shapes and the
// PDF falls back to the raw text when it can't read a value.

export const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

const MONTH_LOOKUP: Record<string, number> = {};
MONTHS.forEach((m, i) => {
  MONTH_LOOKUP[m.toLowerCase()] = i + 1;
});
[
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
].forEach((m, i) => {
  MONTH_LOOKUP[m] = i + 1;
});
MONTH_LOOKUP["sept"] = 9;

export type ParsedDate = { month: number | null; year: number };

/** Returns null for empty or unreadable input. */
export function parseDate(raw: string | undefined | null): ParsedDate | null {
  const s = (raw ?? "").trim();
  if (!s) return null;

  // MM/YYYY, M/YYYY, MM-YYYY, MM.YYYY
  let m = s.match(/^(\d{1,2})\s*[/.\-]\s*(\d{4})$/);
  if (m) {
    const month = Number(m[1]);
    const year = Number(m[2]);
    if (month >= 1 && month <= 12 && validYear(year)) return { month, year };
    return null;
  }
  // YYYY-MM or YYYY/MM
  m = s.match(/^(\d{4})\s*[/.\-]\s*(\d{1,2})$/);
  if (m) {
    const year = Number(m[1]);
    const month = Number(m[2]);
    if (month >= 1 && month <= 12 && validYear(year)) return { month, year };
    return null;
  }
  // YYYY
  m = s.match(/^(\d{4})$/);
  if (m) {
    const year = Number(m[1]);
    return validYear(year) ? { month: null, year } : null;
  }
  // "Mar 2022", "March 2022", "Mar. 2022", "Mar, 2022"
  m = s.match(/^([A-Za-z]+)\.?,?\s+(\d{4})$/);
  if (m) {
    const month = MONTH_LOOKUP[m[1].toLowerCase()];
    const year = Number(m[2]);
    if (month && validYear(year)) return { month, year };
  }
  return null;
}

function validYear(y: number) {
  return y >= 1950 && y <= 2100;
}

/** Storage form: "MM/YYYY" or "YYYY". */
export function toStored(d: ParsedDate | null): string {
  if (!d) return "";
  return d.month ? `${String(d.month).padStart(2, "0")}/${d.year}` : String(d.year);
}

/** Display form for the CV: "Mar 2022" or "2022". Unreadable text passes through. */
export function formatDate(raw: string): string {
  const d = parseDate(raw);
  if (!d) return raw.trim();
  return d.month ? `${MONTHS[d.month - 1]} ${d.year}` : String(d.year);
}

/** True when the date is after the current month (or year, for year-only dates). */
export function isFuture(raw: string, now = new Date()): boolean {
  const d = parseDate(raw);
  if (!d) return false;
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  if (d.year !== y) return d.year > y;
  return d.month !== null && d.month > m;
}

/**
 * "Mar 2022 – Present". En dash, never an em dash.
 * With `expected`, a future end date reads "Expected 2027" (degrees in progress).
 */
export function formatDateRange(
  start: string,
  end: string,
  current: boolean,
  options: { expected?: boolean } = {}
): string {
  const s = formatDate(start);
  const endText = formatDate(end);
  const e = current
    ? "Present"
    : options.expected && endText && isFuture(end)
      ? `Expected ${endText}`
      : endText;
  if (!s && !e) return "";
  if (!s) return e;
  if (!e) return s;
  return `${s} – ${e}`;
}

/** Years offered in the picker, newest first. */
export function yearOptions(): number[] {
  const now = new Date().getFullYear();
  const out: number[] = [];
  for (let y = now + 6; y >= 1960; y--) out.push(y);
  return out;
}
