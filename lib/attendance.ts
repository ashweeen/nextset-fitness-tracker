import { addDays, datesInMonth, weekdayIndex } from './dates';
import type { DayLog, DayStatus } from './types';

/** The earliest logged day. Blank days before it are not counted. */
export function trackingStart(logs: DayLog[]): string | null {
  return logs.reduce<string | null>((min, l) => (!min || l.date < min ? l.date : min), null);
}

/** What the calendar shows for a date. A blank past day after the start is a missed day. */
export function dayState(
  date: string,
  log: DayLog | undefined,
  start: string | null,
  today: string,
): DayStatus | 'blank' {
  if (log) return log.status;
  return start !== null && date >= start && date < today ? 'missed' : 'blank';
}

export function monthSummary(month: string, logs: DayLog[], today: string) {
  const byDate = new Map(logs.map((l) => [l.date, l]));
  const start = trackingStart(logs);
  let attended = 0;
  let missed = 0;
  for (const date of datesInMonth(month)) {
    const state = dayState(date, byDate.get(date), start, today);
    if (state === 'workout') attended++;
    if (state === 'missed') missed++;
  }
  return { attended, missed };
}

/** Workout days in the Monday to Sunday week containing today. */
export function weekCount(logs: DayLog[], today: string): number {
  const monday = addDays(today, -weekdayIndex(today));
  const sunday = addDays(monday, 6);
  return logs.filter((l) => l.status === 'workout' && l.date >= monday && l.date <= sunday).length;
}

export const totalAttended = (logs: DayLog[]) => logs.filter((l) => l.status === 'workout').length;
