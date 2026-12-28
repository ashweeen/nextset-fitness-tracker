'use client';

import { useState } from 'react';
import { clearDay, saveDay } from '@/app/(app)/actions';
import { formatDate } from '@/lib/dates';
import { MUSCLES, type Muscle } from '@/lib/muscles';
import type { DayLog, DayStatus } from '@/lib/types';
import Icon, { Spinner } from './Icon';
import MuscleIcon from './MuscleIcon';
import SlowNotice from './SlowNotice';
import { useToast } from './Toast';
import { useAction } from './useAction';

interface Props {
  date: string;
  log?: DayLog;
  suggested?: Muscle[];
  onSaved?: () => void;
  onDirtyChange?: (dirty: boolean) => void;
}

const signature = (log?: DayLog) => JSON.stringify([log?.status, log?.muscles, log?.cardio]);

export default function DayEditor({ date, log, suggested = [], onSaved, onDirtyChange }: Props) {
  const [muscles, setMuscles] = useState<Muscle[]>(log?.muscles ?? []);
  const [cardio, setCardio] = useState(log?.cardio ?? false);
  const [seen, setSeen] = useState(signature(log));
  const [action, setAction] = useState<DayStatus | 'clear'>('workout');
  const { pending, error, run, clearError } = useAction();
  const toast = useToast();

  // The saved day changed underneath us (saved, cleared or undone): show what is stored.
  if (seen !== signature(log)) {
    setSeen(signature(log));
    setMuscles(log?.muscles ?? []);
    setCardio(log?.cardio ?? false);
  }

  const [hint, setHint] = useState(false);
  const change = (nextMuscles: Muscle[], nextCardio: boolean) => {
    setMuscles(nextMuscles);
    setCardio(nextCardio);
    setHint(false);
    clearError();
    const saved = log?.muscles ?? [];
    onDirtyChange?.(
      nextCardio !== (log?.cardio ?? false) ||
        nextMuscles.length !== saved.length ||
        nextMuscles.some((m) => !saved.includes(m)),
    );
  };

  const commit = (status: DayStatus | 'clear') => {
    if (status === 'workout' && !muscles.length && !cardio) return setHint(true);
    setAction(status);
    const previous = log;
    const day = formatDate(date, { day: 'numeric', month: 'short' });
    const workout = status === 'workout';
    run(
      () =>
        status === 'clear'
          ? clearDay(date)
          : saveDay({ date, status, muscles: workout ? muscles : [], cardio: workout && cardio }),
      () => {
        onDirtyChange?.(false);
        const done = { workout: 'Workout saved', rest: 'Rest day saved', missed: 'Marked as skipped', clear: 'Cleared' };
        toast(`${done[status]} · ${day}`, previous && (() => saveDay(previous)));
        onSaved?.();
      },
    );
  };

  const chip = (label: Muscle | 'Cardio', selected: boolean, onClick: () => void, star = false) => (
    <button
      key={label}
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className="chip"
    >
      <MuscleIcon name={label} className={selected ? 'size-6' : 'size-6 text-accent'} />
      <span className="min-w-0 flex-1">{label}</span>
      {selected && <Icon name="check" />}
      {star && !selected && (
        <>
          <Icon name="star" className="size-3.5 text-accent" />
          <span className="sr-only">(suggested)</span>
        </>
      )}
    </button>
  );

  const busy = (status: DayStatus | 'clear') => pending && action === status && <Spinner />;
  const hintId = `hint-${date}`;

  return (
    <div className="space-y-3">
      <div role="group" aria-label="What did you train?" className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-2">
        {MUSCLES.map((m) =>
          chip(
            m,
            muscles.includes(m),
            () => change(muscles.includes(m) ? muscles.filter((x) => x !== m) : [...muscles, m], cardio),
            suggested.includes(m),
          ),
        )}
        {chip('Cardio', cardio, () => change(muscles, !cardio))}
      </div>

      <button type="button" className="btn-primary w-full" disabled={pending} aria-describedby={hintId} onClick={() => commit('workout')}>
        {busy('workout')}
        {pending && action === 'workout' ? 'Saving…' : 'Save workout'}
      </button>
      <p id={hintId} role="alert" className="error-text empty:hidden">
        {hint ? 'Pick a muscle group or cardio first.' : error}
      </p>
      <SlowNotice active={pending} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn flex-1 !px-2" disabled={pending} onClick={() => commit('rest')}>
          {busy('rest')}Rest day
        </button>
        <button type="button" className="btn flex-1 !px-2" disabled={pending} onClick={() => commit('missed')}>
          {busy('missed')}Skipped
        </button>
        {log && (
          <button type="button" className="btn btn-danger flex-1 !px-2" disabled={pending} onClick={() => commit('clear')}>
            {busy('clear')}Clear
          </button>
        )}
      </div>
    </div>
  );
}
