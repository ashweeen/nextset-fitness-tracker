// Dates are plain YYYY-MM-DD strings. Arithmetic is done in UTC so it never shifts a day.

const DAY_MS = 86_400_000;

const toUtc = (date: string) => new Date(`${date}T00:00:00Z`);
const fromUtc = (d: Date) => d.toISOString().slice(0, 10);

export function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const d = toUtc(date);
  return !Number.isNaN(d.getTime()) && fromUtc(d) === date;
}

export function todayIn(timeZone: string, now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export const addDays = (date: string, days: number) =>
  fromUtc(new Date(toUtc(date).getTime() + days * DAY_MS));

export const daysBetween = (from: string, to: string) =>
  Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / DAY_MS);

/** 0 = Monday ... 6 = Sunday */
export const weekdayIndex = (date: string) => (toUtc(date).getUTCDay() + 6) % 7;

/** Adds calendar months, clamping to the end of shorter months (31 Jan + 1 = 28/29 Feb). */
export function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return fromUtc(new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay))));
}

export const monthOf = (date: string) => date.slice(0, 7);

export const shiftMonth = (month: string, by: number) => monthOf(addMonths(`${month}-01`, by));

export function datesInMonth(month: string): string[] {
  const dates: string[] = [];
  for (let d = `${month}-01`; monthOf(d) === month; d = addDays(d, 1)) dates.push(d);
  return dates;
}

export const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(toUtc(date));
