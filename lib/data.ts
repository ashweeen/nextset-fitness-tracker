import 'server-only';
import { query } from './db';
import { PENDING_NUDGES } from './pending.sql';
import { requireSession } from './session';
import type { DayLog, Measurement, Nudge, Settings } from './types';

export async function getLogs(): Promise<DayLog[]> {
  await requireSession();
  const rows = await query('select date::text as date, status, muscles, cardio from days order by date');
  return rows as unknown as DayLog[];
}

export async function getMeasurements(): Promise<Measurement[]> {
  await requireSession();
  const rows = await query(
    'select date::text as date, height_cm, weight_kg from measurements order by date desc',
  );
  return rows.map((r) => ({
    date: r.date as string,
    heightCm: Number(r.height_cm),
    weightKg: Number(r.weight_kg),
  }));
}

export async function getSettings(): Promise<Settings> {
  await requireSession();
  const [row] = await query('select weekly_goal, target_weight_kg, bmi_upper from settings where id = 1');
  return {
    weeklyGoal: row ? Number(row.weekly_goal) : 4,
    targetWeightKg: row?.target_weight_kg == null ? null : Number(row.target_weight_kg),
    bmiUpper: row ? Number(row.bmi_upper) : 25,
  };
}

export async function getNudges(): Promise<Nudge[]> {
  await requireSession();
  return (await query(PENDING_NUDGES)) as unknown as Nudge[];
}
