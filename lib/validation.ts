import { z } from 'zod';
import { isValidDate } from './dates';
import { MUSCLES } from './muscles';

const date = z.string().refine(isValidDate, 'Pick a valid date');

export const daySchema = z
  .object({
    date,
    status: z.enum(['workout', 'rest', 'missed']),
    muscles: z.array(z.enum(MUSCLES)).transform((m) => MUSCLES.filter((x) => m.includes(x))),
    cardio: z.boolean(),
  })
  .refine((d) => (d.status === 'workout') === (d.muscles.length > 0 || d.cardio), {
    message: 'A workout needs a muscle group or cardio; rest and skipped days have neither',
  });

const weight = z.coerce
  .number()
  .min(25, 'Weight must be 25 to 300 kg')
  .max(300, 'Weight must be 25 to 300 kg');

export const measurementSchema = z.object({
  date,
  heightCm: z.coerce
    .number()
    .min(100, 'Height must be 100 to 250 cm')
    .max(250, 'Height must be 100 to 250 cm'),
  weightKg: weight,
});

export const settingsSchema = z.object({
  weeklyGoal: z.coerce.number().int().min(1).max(7),
  targetWeightKg: z.union([z.literal('').transform(() => null), weight]),
  bmiUpper: z.coerce.number().pipe(z.union([z.literal(23), z.literal(25)])),
});

export const dateSchema = date;

export const nudgeSchema = z.object({ kind: z.enum(['day', 'weight']), date });
