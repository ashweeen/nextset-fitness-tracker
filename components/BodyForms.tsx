'use client';

import { useState } from 'react';
import { deleteMeasurement, saveMeasurement, saveSettings } from '@/app/(app)/actions';
import { assessBmi } from '@/lib/bmi';
import { formatDate } from '@/lib/dates';
import type { Measurement, Settings } from '@/lib/types';
import Status from './Status';
import { useAction } from './useAction';

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block space-y-1">
    <span className="text-sm text-muted">{label}</span>
    {children}
  </label>
);

export function CheckInAndHistory({ measurements, today, bmiUpper }: { measurements: Measurement[]; today: string; bmiUpper: number }) {
  const height = String(measurements[0]?.heightCm ?? '');
  const blank = { date: today, heightCm: height, weightKg: '' };
  const [form, setForm] = useState(blank);
  const { pending, message, run, reset } = useAction();

  const input = (key: keyof typeof form, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input {...props} required className="field" value={form[key]} onChange={(e) => { reset(); setForm({ ...form, [key]: e.target.value }); }} />
  );

  return (
    <>
      <section id="check-in" className="card scroll-mt-4 space-y-3">
        <h2 className="text-lg font-semibold">Check-in</h2>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => saveMeasurement(form));
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label="Height (cm)">{input('heightCm', { type: 'number', inputMode: 'decimal', step: '0.1', min: 100, max: 250 })}</Field>
            <Field label="Weight (kg)">{input('weightKg', { type: 'number', inputMode: 'decimal', step: '0.1', min: 25, max: 300 })}</Field>
          </div>
          <Field label="Date">{input('date', { type: 'date', max: today })}</Field>
          <button className="btn-primary w-full" disabled={pending}>{pending ? 'Saving…' : 'Save check-in'}</button>
          <Status message={message} />
        </form>
      </section>

      {measurements.length > 0 && (
        <section className="card">
          <h2 className="mb-2 text-lg font-semibold">History</h2>
          <ul className="divide-y divide-line">
            {measurements.map((m) => (
              <li key={m.date} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  <span className="block font-medium">{formatDate(m.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <span className="text-sm text-muted">{m.weightKg} kg · BMI {assessBmi(m.heightCm, m.weightKg, bmiUpper).bmi.toFixed(1)}</span>
                </span>
                <span className="flex gap-2">
                  <button
                    className="btn"
                    onClick={() => {
                      reset();
                      setForm({ date: m.date, heightCm: String(m.heightCm), weightKg: String(m.weightKg) });
                      document.getElementById('check-in')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="btn"
                    disabled={pending}
                    onClick={() => confirm(`Delete the entry for ${m.date}?`) && run(() => deleteMeasurement(m.date), 'Deleted')}
                  >
                    Delete
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export function Goals({ settings }: { settings: Settings }) {
  const [form, setForm] = useState({
    weeklyGoal: String(settings.weeklyGoal),
    targetWeightKg: String(settings.targetWeightKg ?? ''),
    bmiUpper: String(settings.bmiUpper),
  });
  const { pending, message, run, reset } = useAction();
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    reset();
    setForm({ ...form, [key]: e.target.value });
  };

  return (
    <section id="goals" className="card scroll-mt-4 space-y-3">
      <h2 className="text-lg font-semibold">Goals</h2>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveSettings(form));
        }}
      >
        <Field label="Gym days per week">
          <select className="field" value={form.weeklyGoal} onChange={set('weeklyGoal')}>
            {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n}>{n}</option>)}
          </select>
        </Field>
        <Field label="Target weight (kg), leave empty for none">
          <input type="number" inputMode="decimal" step="0.1" min={25} max={300} className="field" value={form.targetWeightKg} onChange={set('targetWeightKg')} />
        </Field>
        <Field label="Healthy BMI upper limit">
          <select className="field" value={form.bmiUpper} onChange={set('bmiUpper')}>
            <option value="25">25 (standard)</option>
            <option value="23">23 (used by some Asian guidelines)</option>
          </select>
        </Field>
        <button className="btn-primary w-full" disabled={pending}>{pending ? 'Saving…' : 'Save goals'}</button>
        <Status message={message} />
      </form>
    </section>
  );
}
