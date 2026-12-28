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

export interface Settings {
  weeklyGoal: number;
  targetWeightKg: number | null;
  bmiUpper: number;
}
