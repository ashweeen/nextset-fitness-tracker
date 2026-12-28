import { addDays } from './dates';
import { MUSCLES, type Muscle } from './muscles';
import type { DayLog } from './types';

export type Range = 30 | 90 | 'all';

export interface MuscleCount {
  muscle: Muscle;
  count: number;
}

/** Days each muscle was trained, most first. */
export function muscleCounts(logs: DayLog[], today: string, range: Range): MuscleCount[] {
  const from = range === 'all' ? '' : addDays(today, -(range - 1));
  const inRange = logs.filter((l) => l.status === 'workout' && l.date >= from && l.date <= today);
  return MUSCLES.map((muscle) => ({
    muscle,
    count: inRange.filter((l) => l.muscles.includes(muscle)).length,
  })).sort((a, b) => b.count - a.count);
}

/** Ties list every tied muscle. Both are empty when there is nothing to compare. */
export function mostAndLeast(counts: MuscleCount[]): { most: Muscle[]; least: Muscle[] } {
  const values = counts.map((c) => c.count);
  const max = Math.max(...values);
  const min = Math.min(...values);
  if (max === min) return { most: [], least: [] };
  return {
    most: counts.filter((c) => c.count === max).map((c) => c.muscle),
    least: counts.filter((c) => c.count === min).map((c) => c.muscle),
  };
}
