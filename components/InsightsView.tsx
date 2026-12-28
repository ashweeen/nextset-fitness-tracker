'use client';

import { useState } from 'react';
import { mostAndLeast, muscleCounts, type Range } from '@/lib/stats';
import type { DayLog } from '@/lib/types';

const RANGES: { value: Range; label: string }[] = [
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
  { value: 'all', label: 'All' },
];

export default function InsightsView({ logs, today, children }: { logs: DayLog[]; today: string; children: React.ReactNode }) {
  const [range, setRange] = useState<Range>(30);
  const counts = muscleCounts(logs, today, range);
  const { most, least } = mostAndLeast(counts);
  const max = Math.max(1, ...counts.map((c) => c.count));
  const empty = counts.every((c) => c.count === 0);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Insights</h1>
        <div role="group" aria-label="Time range" className="flex gap-1">
          {RANGES.map((r) => (
            <button key={r.value} aria-pressed={range === r.value} onClick={() => setRange(r.value)} className={range === r.value ? 'btn-primary' : 'btn'}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4 lg:col-start-2 lg:row-start-1">
          {!empty && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
              <section className="card">
                <h2 className="text-sm font-medium text-muted">Most trained</h2>
                <p className="text-xl font-bold">{most.join(', ') || 'All even'}</p>
              </section>
              <section className="card">
                <h2 className="text-sm font-medium text-muted">Needs love</h2>
                <p className="text-xl font-bold">{least.join(', ') || 'All even'}</p>
              </section>
            </div>
          )}
          <div className="hidden lg:block">{children}</div>
        </div>

        <section className="card lg:col-start-1 lg:row-start-1">
          {empty ? (
            <p className="text-muted">Log a few workouts to see patterns.</p>
          ) : (
            <ul className="space-y-3">
              {counts.map((c) => (
                <li key={c.muscle} className="grid grid-cols-[5.5rem_1fr_2rem] items-center gap-2">
                  <span>{c.muscle}</span>
                  <span className="h-4 rounded bg-rest-bg" aria-hidden="true">
                    <span className="block h-4 rounded bg-accent" style={{ width: `${(c.count / max) * 100}%` }} />
                  </span>
                  <span className="text-right font-medium">{c.count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="lg:hidden">{children}</div>
      </div>
    </>
  );
}
