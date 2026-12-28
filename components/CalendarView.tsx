'use client';

import { useEffect, useState } from 'react';
import { dayState, monthSummary, totalAttended, trackingStart } from '@/lib/attendance';
import { datesInMonth, formatDate, monthOf, shiftMonth, weekdayIndex } from '@/lib/dates';
import type { DayLog } from '@/lib/types';
import DayEditor from './DayEditor';

const STATE = {
  workout: { symbol: '✓', label: 'Workout', style: 'bg-done-bg text-done' },
  rest: { symbol: '–', label: 'Rest', style: 'bg-rest-bg text-rest' },
  missed: { symbol: '✕', label: 'Missed', style: 'bg-missed-bg text-missed' },
};

const names = (log: DayLog) => [...log.muscles, ...(log.cardio ? ['Cardio'] : [])];

export default function CalendarView({ logs, today }: { logs: DayLog[]; today: string }) {
  const [month, setMonth] = useState(monthOf(today));
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelected(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const byDate = new Map(logs.map((l) => [l.date, l]));
  const start = trackingStart(logs);
  const dates = datesInMonth(month);
  const { attended, missed } = monthSummary(month, logs, today);
  // The desktop side panel is always open, so it shows today until a day is picked.
  const shown = selected ?? today;
  const shownLog = byDate.get(shown);

  const go = (by: number) => {
    setMonth(shiftMonth(month, by));
    setSelected(null);
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="card space-y-3 !p-2 sm:!p-4">
        <div className="flex items-center justify-between">
          <button className="btn" onClick={() => go(-1)} aria-label="Previous month">‹</button>
          <h1 className="text-xl font-bold">{formatDate(`${month}-01`, { month: 'long', year: 'numeric' })}</h1>
          <button className="btn" onClick={() => go(1)} aria-label="Next month" disabled={month >= monthOf(today)}>›</button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted" aria-hidden="true">
          {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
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
                aria-pressed={selected === date}
                disabled={date > today}
                onClick={() => setSelected(date)}
                className={`flex min-h-14 min-w-0 flex-col items-center rounded-lg p-1 text-sm md:min-h-24 ${info?.style ?? ''} ${date === today ? 'ring-2 ring-accent' : ''} ${selected === date ? 'outline-2 outline-text' : ''} disabled:opacity-35`}
              >
                <span className="font-medium">{Number(date.slice(8))}</span>
                <span aria-hidden="true">{info?.symbol}</span>
                <span className="hidden w-full text-[11px] leading-tight md:block">
                  {trained.slice(0, 3).map((n) => <span key={n} className="block truncate">{n}</span>)}
                  {trained.length > 3 && <span className="block">+{trained.length - 3}</span>}
                </span>
              </button>
            );
          })}
        </div>
        <p className="font-medium">Attended {attended} · Missed {missed}</p>
        <p className="text-sm text-muted">All time: {totalAttended(logs)} days attended</p>
        <p className="flex flex-wrap gap-3 text-sm text-muted">
          {Object.values(STATE).map((s) => (
            <span key={s.label}><span className={`mr-1 inline-block w-5 rounded text-center ${s.style}`}>{s.symbol}</span>{s.label}</span>
          ))}
        </p>
      </section>

      {/* One editor: bottom sheet on phones, dialog on tablets, side panel on desktops. */}
      {selected && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSelected(null)} />}
      <section
        aria-label="Day details"
        className={`card space-y-3 lg:sticky lg:top-6 ${
          selected
            ? 'fixed inset-x-0 bottom-0 z-40 max-h-[85dvh] overflow-y-auto rounded-b-none md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2 md:w-[32rem] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl lg:sticky lg:inset-auto lg:top-6 lg:z-auto lg:w-auto lg:translate-x-0 lg:translate-y-0'
            : 'hidden lg:block'
        }`}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{formatDate(shown, { weekday: 'short', day: 'numeric', month: 'long' })}</h2>
          {selected && <button className="btn lg:hidden" onClick={() => setSelected(null)}>Close</button>}
        </div>
        <DayEditor key={shown} date={shown} log={shownLog} />
      </section>
    </div>
  );
}
