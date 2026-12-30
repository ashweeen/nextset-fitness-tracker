import type { Muscle } from './muscles';

export type DayStatus = 'workout' | 'rest' | 'missed';

export interface DayLog {
  date: string; // YYYY-MM-DD
  status: DayStatus;
  muscles: Muscle[];
  cardio: boolean;
}

export interface Measurement {
  date: string;
  heightCm: number;
  weightKg: number;
}

/** A request from the partner to update a day, or to weigh in (date = when it was asked). */
export interface Nudge {
  kind: 'day' | 'weight';
  date: string;
}

export interface Settings {
  weeklyGoal: number;
  targetWeightKg: number | null;
  bmiUpper: number;
}
