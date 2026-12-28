import { addMonths } from './dates';
import type { Measurement } from './types';

export const BMI_LOWER = 18.5;

export type BmiCategory = 'Underweight' | 'Healthy' | 'Overweight' | 'Obese';

export interface BmiResult {
  bmi: number; // one decimal
  category: BmiCategory;
  gainKg: number;
  loseKg: number;
}

const roundUp = (kg: number) => Math.ceil(kg * 10 - 1e-9) / 10;

/** upper is the first BMI that counts as overweight (25, or 23). */
export function assessBmi(heightCm: number, weightKg: number, upper = 25): BmiResult {
  const h2 = (heightCm / 100) ** 2;
  const bmi = Math.round((weightKg / h2) * 10) / 10;
  const category: BmiCategory =
    bmi < BMI_LOWER ? 'Underweight' : bmi < upper ? 'Healthy' : bmi < 30 ? 'Overweight' : 'Obese';
  return {
    bmi,
    category,
    gainKg: bmi < BMI_LOWER ? roundUp(BMI_LOWER * h2 - weightKg) : 0,
    loseKg: bmi >= upper ? roundUp(weightKg - (upper - 0.1) * h2) : 0,
  };
}

/** Positive means kilos to lose, negative kilos to gain, 0 means reached. */
export const toTarget = (weightKg: number, targetKg: number) =>
  Math.round((weightKg - targetKg) * 10) / 10;

export const latest = (measurements: Measurement[]): Measurement | null =>
  measurements.reduce<Measurement | null>((a, m) => (!a || m.date > a.date ? m : a), null);

export function checkInDue(measurements: Measurement[], today: string): boolean {
  const last = latest(measurements);
  return !last || today >= addMonths(last.date, 1);
}
