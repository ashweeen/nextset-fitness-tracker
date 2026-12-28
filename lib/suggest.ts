import { addDays, daysBetween } from './dates';
import { MUSCLES, type Muscle } from './muscles';
import { muscleCounts } from './stats';
import type { DayLog } from './types';

export interface Suggestion {
  targetDate: string;
  picks: { muscle: Muscle; daysSince: number | null }[]; // empty means rest
}

/** The two muscles that have waited longest, skipping any trained on the target day or the day before. */
export function suggestNext(logs: DayLog[], today: string): Suggestion {
  const targetDate = logs.some((l) => l.date === today) ? addDays(today, 1) : today;
  const dayBefore = addDays(targetDate, -1);
  const recent = new Map(muscleCounts(logs, today, 30).map((c) => [c.muscle, c.count]));

  const lastTrained = (muscle: Muscle) =>
    logs.reduce(
      (last, l) => (l.status === 'workout' && l.muscles.includes(muscle) && l.date > last ? l.date : last),
      '',
    );

  const picks = MUSCLES.map((muscle) => ({ muscle, last: lastTrained(muscle) }))
    .filter((m) => m.last < dayBefore)
    // '' (never trained) sorts before any date. Sort is stable, so list order breaks final ties.
    .sort((a, b) => a.last.localeCompare(b.last) || recent.get(a.muscle)! - recent.get(b.muscle)!)
    .slice(0, 2)
    .map(({ muscle, last }) => ({ muscle, daysSince: last ? daysBetween(last, targetDate) : null }));

  return { targetDate, picks };
}
