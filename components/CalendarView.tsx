'use client';

import { useSearchParams } from 'next/navigation';
import { useRef, useState, useSyncExternalStore } from 'react';
import { dayState, monthSummary, totalAttended, trackingStart } from '@/lib/attendance';
import { datesInMonth, formatDate, isValidDate, monthOf, shiftMonth, weekdayIndex } from '@/lib/dates';
import { MUSCLES } from '@/lib/muscles';
import type { DayLog } from '@/lib/types';
import DayDetails from './DayDetails';
import DayEditor from './DayEditor';
import DayRing from './DayRing';
import DaySheet from './DaySheet';
import Icon from './Icon';
import { EmptyState, PageHeader } from './ui';

const STATE = { workout: 'Workout', rest: 'Rest', missed: 'Missed' } as const;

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

interface Props {
  logs: DayLog[];
  today: string;
  readOnly: boolean;
  /** Days with a request still waiting. */
  asked: string[];
}

export default function CalendarView({ logs, today, readOnly, asked }: Props) {
  // The month lives in the address, so reload and Back keep your place.
  const search = useSearchParams();
  const param = search.get('month') ?? '';
  const month = isValidDate(`${param}-01`) && param <= monthOf(today) ? param : monthOf(today);
  // A request opens its day straight away.
  const [selected, setSelected] = useState<string | null>(() => {
    const day = search.get('day') ?? '';
    return isValidDate(day) && day <= today ? day : null;
  });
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

  const editor = readOnly ? (
    <DayDetails key={shown} date={shown} log={byDate.get(shown)} asked={asked.includes(shown)} />
  ) : (
    <DayEditor
      key={shown}
      date={shown}
      log={byDate.get(shown)}
      onDirtyChange={(value) => (dirty.current = value)}
      onSaved={desktop ? undefined : () => setSelected(null)}
    />
  );

  return (
    <>
      <PageHeader title="History" />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section data-od-id="month" className="card -mx-2 space-y-3 !p-1 sm:mx-0 sm:!p-4">
        <div className="flex items-center justify-between gap-2">
          <button className="btn !px-3" onClick={() => go(-1)} aria-label="Previous month"><Icon name="left" className="size-5 text-accent" /></button>
          <h2 aria-live="polite" className="card-title min-w-0 text-center">{formatDate(`${month}-01`, { month: 'long', year: 'numeric' })}</h2>
          <button className="btn !px-3" onClick={() => go(1)} aria-label="Next month" disabled={month >= monthOf(today)}><Icon name="right" className="size-5 text-accent" /></button>
        </div>
        <div className="grid grid-cols-7 gap-0.5 text-center text-xs font-semibold text-muted sm:gap-1" aria-hidden="true">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
          {Array.from({ length: weekdayIndex(dates[0]) }, (_, i) => <span key={i} />)}
          {dates.map((date) => {
            const log = byDate.get(date);
            const state = dayState(date, log, start, today);
            const trained = log ? names(log) : [];
            const label = [formatDate(date, { day: 'numeric', month: 'long' }), state === 'blank' ? 'nothing logged' : STATE[state], ...trained, ...(asked.includes(date) ? ['update requested'] : [])].join(', ');
            return (
              <button
                key={date}
                aria-label={label}
                aria-current={date === today ? 'date' : undefined}
                aria-pressed={selected === date}
                disabled={date > today}
                onClick={() => select(date)}
                className={`press flex min-h-16 min-w-0 flex-col items-center gap-1 rounded-sm py-1 tabular-nums hover:bg-sunken md:min-h-28 ${selected === date ? 'bg-sunken' : ''} disabled:opacity-35`}
              >
                <span className={`flex size-6 items-center justify-center rounded-pill text-sm font-semibold ${date === today ? 'bg-ring-days text-bg' : ''} ${asked.includes(date) ? 'border-2 border-accent' : ''}`}>{Number(date.slice(8))}</span>
                <DayRing state={state} muscles={(log?.muscles.length ?? 0) / MUSCLES.length} className="size-8 md:size-10" />
                <span className="hidden w-full text-xs leading-tight text-muted md:block">
                  {trained.slice(0, 2).map((n) => <span key={n} className="block truncate">{n}</span>)}
                  {trained.length > 2 && <span className="block">+{trained.length - 2}</span>}
                </span>
              </button>
            );
          })}
        </div>
        {logs.length === 0 && (
          <div className="px-2 sm:px-0">
            <EmptyState title="No workouts yet">
              {readOnly ? 'Logged days show up here. Pick a day to ask for an update.' : 'Pick a day to log it. Your history starts with the first one.'}
            </EmptyState>
          </div>
        )}
        <div className="border-t border-line px-2 pb-2 pt-3 sm:px-0 sm:pb-0">
          <p className="stat">Attended {attended} · Missed {missed}</p>
          <p className="hint">All time: {totalAttended(logs)} {totalAttended(logs) === 1 ? 'day' : 'days'} attended</p>
          <p className="hint mt-2">Outer ring: showed up. Inner ring: muscle groups trained.</p>
          {asked.length > 0 && <p className="hint">Circled date: update requested.</p>}
        </div>
      </section>

      {desktop ? (
        <section data-od-id="day-panel" aria-label="Day details" className="card sticky top-6 space-y-3 lg:top-6">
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
    </>
  );
}
