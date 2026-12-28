'use client';

import { useSearchParams } from 'next/navigation';
import { useRef, useState, useSyncExternalStore } from 'react';
import { dayState, monthSummary, totalAttended, trackingStart } from '@/lib/attendance';
import { datesInMonth, formatDate, isValidDate, monthOf, shiftMonth, weekdayIndex } from '@/lib/dates';
import type { DayLog } from '@/lib/types';
import DayEditor from './DayEditor';
import DaySheet from './DaySheet';
import Icon from './Icon';
import { EmptyState } from './ui';

const STATE = {
  workout: { icon: 'check', label: 'Workout', style: 'bg-success-bg text-success' },
  rest: { icon: 'minus', label: 'Rest', style: 'bg-sunken text-fg-2' },
  missed: { icon: 'cross', label: 'Missed', style: 'bg-danger-bg text-danger' },
} as const;

const names = (log: DayLog) => [...log.muscles, ...(log.cardio ? ['Cardio'] : [])];

const DESKTOP = '(min-width: 1024px)';
const useIsDesktop = () =>
  useSyncExternalStore(
    (notify) => {
      const query = matchMedia(DESKTOP);
      query.addEventListener('change', notify);
      return () => query.removeEventListener('change', notify);
    },
    () => matchMedia(DESKTOP).matches,
    () => false,
  );

export default function CalendarView({ logs, today }: { logs: DayLog[]; today: string }) {
  // The month lives in the address, so reload and Back keep your place.
  const param = useSearchParams().get('month') ?? '';
  const month = isValidDate(`${param}-01`) && param <= monthOf(today) ? param : monthOf(today);
  const [selected, setSelected] = useState<string | null>(null);
  const dirty = useRef(false);
  const desktop = useIsDesktop();

  const byDate = new Map(logs.map((l) => [l.date, l]));
  const start = trackingStart(logs);
  const dates = datesInMonth(month);
  const { attended, missed } = monthSummary(month, logs, today);
  // The desktop side panel is always open, so it shows today until a day is picked.
  const shown = selected ?? today;
  const title = formatDate(shown, { weekday: 'short', day: 'numeric', month: 'long' });

  const select = (date: string | null) => {
    if (dirty.current && !confirm('Discard your unsaved changes?')) return;
    dirty.current = false;
    setSelected(date);
  };

  const go = (by: number) => {
    if (dirty.current && !confirm('Discard your unsaved changes?')) return;
    dirty.current = false;
    setSelected(null);
    window.history.replaceState(null, '', `?month=${shiftMonth(month, by)}`);
  };

  const editor = (
    <DayEditor
      key={shown}
      date={shown}
      log={byDate.get(shown)}
      onDirtyChange={(value) => (dirty.current = value)}
      onSaved={desktop ? undefined : () => setSelected(null)}
    />
  );

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section data-od-id="month" className="card -mx-2 space-y-3 !p-1 sm:mx-0 sm:!p-4">
        <div className="flex items-center justify-between gap-2">
          <button className="btn !px-3" onClick={() => go(-1)} aria-label="Previous month"><Icon name="left" className="size-5" /></button>
          <h1 aria-live="polite" className="card-title min-w-0 text-center">{formatDate(`${month}-01`, { month: 'long', year: 'numeric' })}</h1>
          <button className="btn !px-3" onClick={() => go(1)} aria-label="Next month" disabled={month >= monthOf(today)}><Icon name="right" className="size-5" /></button>
        </div>
        <div className="grid grid-cols-7 gap-0.5 text-center sm:gap-1 text-sm text-muted" aria-hidden="true">
          {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
          {Array.from({ length: weekdayIndex(dates[0]) }, (_, i) => <span key={i} />)}
          {dates.map((date) => {
            const log = byDate.get(date);
            const state = dayState(date, log, start, today);
            const info = state === 'blank' ? null : STATE[state];
            const trained = log ? names(log) : [];
            const label = [formatDate(date, { day: 'numeric', month: 'long' }), info?.label ?? 'nothing logged', ...trained].join(', ');
            return (
              <button
                key={date}
                aria-label={label}
                aria-current={date === today ? 'date' : undefined}
                aria-pressed={selected === date}
                disabled={date > today}
                onClick={() => select(date)}
                className={`press flex min-h-14 min-w-0 flex-col items-center gap-0.5 rounded-sm p-1 tabular-nums md:min-h-24 ${info?.style ?? 'hover:bg-sunken'} ${date === today ? 'ring-2 ring-fg' : ''} ${selected === date ? 'outline-2 outline-offset-2 outline-fg' : ''} disabled:opacity-40`}
              >
                <span className="font-semibold">{Number(date.slice(8))}</span>
                {info && <Icon name={info.icon} />}
                <span className="hidden w-full text-xs leading-tight md:block">
                  {trained.slice(0, 3).map((n) => <span key={n} className="block truncate">{n}</span>)}
                  {trained.length > 3 && <span className="block">+{trained.length - 3}</span>}
                </span>
              </button>
            );
          })}
        </div>
        {logs.length === 0 && (
          <div className="px-2 sm:px-0">
            <EmptyState title="No workouts yet">Pick a day to log it. Your history starts with the first one.</EmptyState>
          </div>
        )}
        <p className="px-2 font-medium tabular-nums sm:px-0">Attended {attended} · Missed {missed}</p>
        <p className="px-2 text-sm text-muted sm:px-0">All time: {totalAttended(logs)} {totalAttended(logs) === 1 ? 'day' : 'days'} attended</p>
        <ul className="flex flex-wrap gap-3 px-2 pb-1 text-sm text-muted sm:px-0 sm:pb-0">
          {Object.values(STATE).map((s) => (
            <li key={s.label} className="flex items-center gap-1">
              <span className={`flex size-5 items-center justify-center rounded-sm ${s.style}`}><Icon name={s.icon} className="size-3" /></span>
              {s.label}
            </li>
          ))}
        </ul>
      </section>

      {desktop ? (
        <section data-od-id="day-panel" aria-label="Day details" className="card sticky top-6 space-y-3">
          <h2 className="card-title">{title}</h2>
          {editor}
        </section>
      ) : (
        selected && (
          <DaySheet label={title} onClose={() => select(null)}>
            <div className="flex items-center justify-between">
              <h2 className="card-title">{title}</h2>
              <button className="btn" onClick={() => select(null)}>Close</button>
            </div>
            {editor}
          </DaySheet>
        )
      )}
    </div>
  );
}
