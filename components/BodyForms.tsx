'use client';

import { useId, useRef, useState } from 'react';
import type { z } from 'zod';
import { deleteMeasurement, saveMeasurement, saveSettings } from '@/app/(app)/actions';
import { assessBmi } from '@/lib/bmi';
import { formatDate } from '@/lib/dates';
import type { Measurement, Settings } from '@/lib/types';
import { measurementSchema, settingsSchema } from '@/lib/validation';
import { Spinner } from './Icon';
import SlowNotice from './SlowNotice';
import { useToast } from './Toast';
import { EmptyState } from './ui';
import { useAction } from './useAction';

/**
 * Checks fields with the same rules as the server. A field is flagged when you leave it or submit,
 * then re-checked as you type.
 */
function useForm<T extends Record<string, string>>(schema: z.ZodType, initial: T) {
  const [values, setValues] = useState(initial);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const id = useId();
  const form = useRef<HTMLFormElement>(null);

  const parsed = schema.safeParse(values);
  const errorFor = (key: keyof T) =>
    touched[key] ? parsed.error?.issues.find((i) => i.path[0] === key)?.message : undefined;

  const field = (key: keyof T & string) => ({
    id: `${id}-${key}`,
    name: key,
    value: values[key],
    'aria-invalid': errorFor(key) ? true : undefined,
    'aria-describedby': errorFor(key) ? `${id}-${key}-error` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setValues((v) => ({ ...v, [key]: e.target.value })),
    onBlur: () => values[key] && setTouched((t) => ({ ...t, [key]: true })),
  });

  const submit = (onValid: () => void) => (e: React.FormEvent) => {
    e.preventDefault();
    if (parsed.success) return onValid();
    setTouched(Object.fromEntries(Object.keys(values).map((k) => [k, true])) as typeof touched);
    const first = parsed.error.issues[0].path[0];
    form.current?.querySelector<HTMLElement>(`[name="${String(first)}"]`)?.focus();
  };

  const reset = (next: T) => {
    setValues(next);
    setTouched({});
  };

  return { values, field, errorFor, submit, reset, form };
}

// Keeps focus in the field while the button is pressed. Otherwise the blur error appears first,
// pushes the button down and swallows the tap.
const keepFocus = (e: React.MouseEvent) => e.preventDefault();

function Field({ label, control, error, hint }: { label: string; control: React.ReactElement<{ id?: string }>; error?: string; hint?: string }) {
  const id = control.props.id;
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="label">{label}</label>
      {control}
      {hint && <p className="hint">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="error-text">{error}</p>}
    </div>
  );
}

const day = (date: string) => formatDate(date, { day: 'numeric', month: 'short', year: 'numeric' });

export function CheckInAndHistory({ measurements, today, bmiUpper, readOnly }: { measurements: Measurement[]; today: string; bmiUpper: number; readOnly: boolean }) {
  const blank = { date: today, heightCm: String(measurements[0]?.heightCm ?? ''), weightKg: '' };
  const { values, field, errorFor, submit, reset, form } = useForm(measurementSchema, blank);
  const saving = useAction();
  const removing = useAction();
  const toast = useToast();
  const number = { type: 'number', inputMode: 'decimal', step: '0.1', className: 'field', required: true } as const;
  const replacing = measurements.find((m) => m.date === values.date);

  return (
    <>
      {!readOnly && (
      <section data-od-id="check-in" id="check-in" className="card space-y-3">
        <h2 className="card-title">Check-in</h2>
        <form
          ref={form}
          noValidate
          className="space-y-3"
          onSubmit={submit(() =>
            saving.run(
              () => saveMeasurement(values),
              () => {
                toast(`Check-in saved · ${day(values.date)}`, replacing ? () => saveMeasurement(replacing) : () => deleteMeasurement(values.date));
                reset({ ...values, date: today, weightKg: '' });
              },
            ),
          )}
        >
          <div className="grid grid-cols-2 items-start gap-3">
            <Field label="Height (cm)" error={errorFor('heightCm')} control={<input {...number} {...field('heightCm')} />} />
            <Field label="Weight (kg)" error={errorFor('weightKg')} control={<input {...number} {...field('weightKg')} />} />
          </div>
          <Field
            label="Date"
            error={errorFor('date')}
            hint={replacing ? 'This replaces the entry already saved for this date.' : undefined}
            control={<input type="date" max={today} required className="field" {...field('date')} />}
          />
          <button className="btn-primary w-full" disabled={saving.pending} onMouseDown={keepFocus}>
            {saving.pending && <Spinner />}
            {saving.pending ? 'Saving…' : 'Save check-in'}
          </button>
          <SlowNotice active={saving.pending} />
          {saving.error && <p role="alert" className="error-text">{saving.error}</p>}
        </form>
      </section>
      )}

      {measurements.length === 0 ? (
        <section data-od-id="history-empty" className="card">
          <EmptyState title="No history yet">{readOnly ? 'Saved check-ins are listed here.' : 'Each check-in you save is listed here, so you can see how your weight changes.'}</EmptyState>
        </section>
      ) : (
        <section data-od-id="history" className="card">
          <h2 className="card-title mb-2">History</h2>
          {removing.error && <p role="alert" className="error-text">{removing.error}</p>}
          <ul className="divide-y divide-line">
            {measurements.map((m) => (
              <li key={m.date} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="tabular-nums">
                  <span className="block font-medium">{day(m.date)}</span>
                  <span className="hint">{m.weightKg} kg · BMI {assessBmi(m.heightCm, m.weightKg, bmiUpper).bmi.toFixed(1)}</span>
                </span>
                {!readOnly && <span className="flex flex-wrap gap-2">
                  <button
                    className="btn"
                    aria-label={`Edit ${day(m.date)}`}
                    onClick={() => {
                      reset({ date: m.date, heightCm: String(m.heightCm), weightKg: String(m.weightKg) });
                      form.current?.querySelector<HTMLElement>('[name="weightKg"]')?.focus();
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-danger"
                    aria-label={`Delete ${day(m.date)}`}
                    disabled={removing.pending}
                    onClick={() => removing.run(() => deleteMeasurement(m.date), () => toast(`Deleted · ${day(m.date)}`, () => saveMeasurement(m)))}
                  >
                    Delete
                  </button>
                </span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export function Goals({ settings }: { settings: Settings }) {
  const { values, field, errorFor, submit, form } = useForm(settingsSchema, {
    weeklyGoal: String(settings.weeklyGoal),
    targetWeightKg: String(settings.targetWeightKg ?? ''),
    bmiUpper: String(settings.bmiUpper),
  });
  const { pending, error, run } = useAction();
  const toast = useToast();

  return (
    <section data-od-id="goals" id="goals" className="card space-y-3">
      <h2 className="card-title">Goals</h2>
      <form ref={form} noValidate className="space-y-3" onSubmit={submit(() => run(() => saveSettings(values), () => toast('Goals saved')))}>
        <Field
          label="Gym days per week"
          control={
            <select className="field" {...field('weeklyGoal')}>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n}>{n}</option>)}
            </select>
          }
        />
        <Field
          label="Target weight (kg)"
          hint="Optional. Leave empty for no target."
          error={errorFor('targetWeightKg')}
          control={<input type="number" inputMode="decimal" step="0.1" className="field" {...field('targetWeightKg')} />}
        />
        <Field
          label="Healthy BMI upper limit"
          control={
            <select className="field" {...field('bmiUpper')}>
              <option value="25">25 (standard)</option>
              <option value="23">23 (used by some Asian guidelines)</option>
            </select>
          }
        />
        <button className="btn w-full" disabled={pending} onMouseDown={keepFocus}>
          {pending && <Spinner />}
          {pending ? 'Saving…' : 'Save goals'}
        </button>
        <SlowNotice active={pending} />
        {error && <p role="alert" className="error-text">{error}</p>}
      </form>
    </section>
  );
}
