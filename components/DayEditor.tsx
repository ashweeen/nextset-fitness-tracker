'use client';

import { useState } from 'react';
import { clearDay, saveDay } from '@/app/(app)/actions';
import { MUSCLES, type Muscle } from '@/lib/muscles';
import type { DayLog, DayStatus } from '@/lib/types';
import Status from './Status';
import { useAction } from './useAction';

interface Props {
  date: string;
  log?: DayLog;
  suggested?: Muscle[];
  onSaved?: () => void;
}

export default function DayEditor({ date, log, suggested = [], onSaved }: Props) {
  const [muscles, setMuscles] = useState<Muscle[]>(log?.muscles ?? []);
  const [cardio, setCardio] = useState(log?.cardio ?? false);
  const { pending, message, run } = useAction();

  const save = (status: DayStatus) => {
    const workout = status === 'workout';
    if (!workout) {
      setMuscles([]);
      setCardio(false);
    }
    run(
      () => saveDay({ date, status, muscles: workout ? muscles : [], cardio: workout && cardio }),
      'Saved ✓',
      onSaved,
    );
  };

  const chip = (label: string, selected: boolean, onClick: () => void, star = false) => (
    <button
      key={label}
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-12 rounded-xl border px-2 font-medium ${selected ? 'border-accent bg-accent text-accent-text' : 'border-line hover:border-accent'}`}
    >
      {selected && <span aria-hidden="true">✓ </span>}
      {label}
      {star && !selected && (
        <span className="text-accent">
          {' '}
          <span aria-hidden="true">★</span>
          <span className="sr-only">(suggested)</span>
        </span>
      )}
    </button>
  );

  return (
    <div className="space-y-3">
      <div role="group" aria-label="What did you train?" className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
        {MUSCLES.map((m) =>
          chip(
            m,
            muscles.includes(m),
            () => setMuscles((s) => (s.includes(m) ? s.filter((x) => x !== m) : [...s, m])),
            suggested.includes(m),
          ),
        )}
        {chip('Cardio', cardio, () => setCardio((c) => !c))}
      </div>

      <button
        type="button"
        className="btn-primary w-full"
        disabled={pending || (!muscles.length && !cardio)}
        onClick={() => save('workout')}
      >
        {pending ? 'Saving…' : 'Save workout'}
      </button>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn flex-1" disabled={pending} onClick={() => save('rest')}>
          Rest day
        </button>
        <button type="button" className="btn flex-1" disabled={pending} onClick={() => save('missed')}>
          Skipped
        </button>
        {log && (
          <button
            type="button"
            className="btn flex-1"
            disabled={pending}
            onClick={() => {
              setMuscles([]);
              setCardio(false);
              run(() => clearDay(date), 'Cleared', onSaved);
            }}
          >
            Clear
          </button>
        )}
      </div>
      <Status message={message} />
    </div>
  );
}
