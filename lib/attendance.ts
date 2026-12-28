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

/** The seven dates, Monday to Sunday, of the week containing today. */
export function weekDates(today: string): string[] {
  const monday = addDays(today, -weekdayIndex(today));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

const weekWorkouts = (logs: DayLog[], today: string) => {
  const dates = weekDates(today);
  return logs.filter((l) => l.status === 'workout' && dates.includes(l.date));
};

/** Workout days this week. */
export const weekCount = (logs: DayLog[], today: string) => weekWorkouts(logs, today).length;

/** Different muscle groups trained this week. */
export const weekMuscles = (logs: DayLog[], today: string) =>
  new Set(weekWorkouts(logs, today).flatMap((l) => l.muscles)).size;

export const totalAttended = (logs: DayLog[]) => logs.filter((l) => l.status === 'workout').length;
