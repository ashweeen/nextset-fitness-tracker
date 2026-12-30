'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { query } from '@/lib/db';
import { getToday, requireOwner, requireSession } from '@/lib/session';
import { SESSION_COOKIE } from '@/lib/token';
import { dateSchema, daySchema, measurementSchema, nudgeSchema, settingsSchema } from '@/lib/validation';

export type Result = { ok: true } | { ok: false; error: string };

const done = (): Result => {
  revalidatePath('/', 'layout');
  return { ok: true };
};
const fail = (error: string): Result => ({ ok: false, error });

export async function saveDay(input: unknown): Promise<Result> {
  await requireOwner();
  const parsed = daySchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { date, status, muscles, cardio } = parsed.data;
  if (date > (await getToday())) return fail('Future days cannot be logged');
  await query(
    `insert into days (date, status, muscles, cardio) values ($1, $2, $3, $4)
     on conflict (date) do update
     set status = excluded.status, muscles = excluded.muscles, cardio = excluded.cardio, updated_at = now()`,
    [date, status, muscles, cardio],
  );
  return done();
}

export async function clearDay(input: unknown): Promise<Result> {
  await requireOwner();
  const parsed = dateSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  await query('delete from days where date = $1', [parsed.data]);
  return done();
}

export async function saveMeasurement(input: unknown): Promise<Result> {
  await requireOwner();
  const parsed = measurementSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { date, heightCm, weightKg } = parsed.data;
  if (date > (await getToday())) return fail('The date cannot be in the future');
  await query(
    `insert into measurements (date, height_cm, weight_kg) values ($1, $2, $3)
     on conflict (date) do update
     set height_cm = excluded.height_cm, weight_kg = excluded.weight_kg, updated_at = now()`,
    [date, heightCm, weightKg],
  );
  return done();
}

export async function deleteMeasurement(input: unknown): Promise<Result> {
  await requireOwner();
  const parsed = dateSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  await query('delete from measurements where date = $1', [parsed.data]);
  return done();
}

export async function saveSettings(input: unknown): Promise<Result> {
  await requireOwner();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { weeklyGoal, targetWeightKg, bmiUpper } = parsed.data;
  await query(
    `insert into settings (id, weekly_goal, target_weight_kg, bmi_upper) values (1, $1, $2, $3)
     on conflict (id) do update
     set weekly_goal = excluded.weekly_goal, target_weight_kg = excluded.target_weight_kg,
         bmi_upper = excluded.bmi_upper`,
    [weeklyGoal, targetWeightKg, bmiUpper],
  );
  return done();
}

/** The partner asks for an update. The owner sees it the next time the app is open. */
export async function addNudge(input: unknown): Promise<Result> {
  if ((await requireSession()) !== 'partner') return fail('Only your partner can send a request');
  const parsed = nudgeSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { kind, date } = parsed.data;
  if (date > (await getToday())) return fail('Future days cannot be logged yet');
  // One weigh-in request at a time.
  if (kind === 'weight') await query(`delete from nudges where kind = 'weight'`);
  await query(
    `insert into nudges (kind, date) values ($1, $2)
     on conflict (kind, date) do update set created_at = now()`,
    [kind, date],
  );
  return done();
}

/** The partner withdraws a request, or the owner dismisses it. */
export async function removeNudge(input: unknown): Promise<Result> {
  await requireSession();
  const parsed = nudgeSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  await query('delete from nudges where kind = $1 and date = $2', [parsed.data.kind, parsed.data.date]);
  return done();
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/welcome');
}
