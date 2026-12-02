/**
 * Date helpers. Everything is a plain ISO date string ("2026-11-30") in UTC,
 * so string comparison is also chronological comparison.
 */

export type IsoDate = string;
/** "2026-11" */
export type MonthKey = string;

export function toIso(date: Date): IsoDate {
  return date.toISOString().slice(0, 10);
}

export function fromIso(iso: IsoDate): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function addDays(iso: IsoDate, days: number): IsoDate {
  const d = fromIso(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return toIso(d);
}

/** Same day-of-month `months` later, clamped to the 28th so it always exists. */
export function addMonthsClamped(iso: IsoDate, months: number): IsoDate {
  const d = fromIso(iso);
  const day = Math.min(d.getUTCDate(), 28);
  const result = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, day));
  return toIso(result);
}

export function monthKey(iso: IsoDate): MonthKey {
  return iso.slice(0, 7);
}

export function monthStart(key: MonthKey): IsoDate {
  return `${key}-01`;
}

export function monthEnd(key: MonthKey): IsoDate {
  const [y, m] = key.split("-").map(Number);
  return toIso(new Date(Date.UTC(y, m, 0)));
}

export function addMonthsToKey(key: MonthKey, months: number): MonthKey {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + months, 1));
  return toIso(d).slice(0, 7);
}

/** Inclusive list of month keys from `from` to `to`. */
export function monthRange(from: MonthKey, to: MonthKey): MonthKey[] {
  const keys: MonthKey[] = [];
  let cursor = from;
  while (cursor <= to) {
    keys.push(cursor);
    cursor = addMonthsToKey(cursor, 1);
  }
  return keys;
}

export function monthsBetween(a: IsoDate, b: IsoDate): number {
  const da = fromIso(a);
  const db = fromIso(b);
  return (db.getUTCFullYear() - da.getUTCFullYear()) * 12 + (db.getUTCMonth() - da.getUTCMonth());
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatMonth(key: MonthKey, withYear = true): string {
  const [y, m] = key.split("-").map(Number);
  return withYear ? `${MONTHS[m - 1]} ${y}` : MONTHS[m - 1];
}

export function formatDate(iso: IsoDate): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}
