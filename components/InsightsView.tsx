'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { mostAndLeast, muscleCounts, type Range } from '@/lib/stats';
import type { DayLog } from '@/lib/types';

const RANGES: { value: Range; label: string }[] = [
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
  { value: 'all', label: 'All' },
];

export default function InsightsView({ logs, today, children }: { logs: DayLog[]; today: string; children: React.ReactNode }) {
  // The range lives in the address, so reload and Back keep your choice.
  const param = useSearchParams().get('range');
  const range: Range = param === 'all' ? 'all' : param === '90' ? 90 : 30;
  const counts = muscleCounts(logs, today, range);
  const { most, least } = mostAndLeast(counts);
  const max = Math.max(1, ...counts.map((c) => c.count));
  const empty = counts.every((c) => c.count === 0);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Insights</h1>
        <div role="group" aria-label="Time range" className="flex flex-wrap gap-1 rounded-2xl border border-line bg-surface p-1">
          {RANGES.map((r) => (
            <button
              key={r.value}
              aria-pressed={range === r.value}
              onClick={() => window.history.replaceState(null, '', `?range=${r.value}`)}
              className={`press min-h-11 rounded-xl px-4 font-medium ${range === r.value ? 'bg-accent text-accent-text' : 'text-muted hover:text-text'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        {!empty && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-start-2 lg:row-start-1 lg:grid-cols-1">
            <section className="card">
              <h2 className="text-sm font-medium text-muted">Most trained</h2>
              <p className="text-2xl font-bold">{most.join(', ') || 'All even'}</p>
            </section>
            <section className="card">
              <h2 className="text-sm font-medium text-muted">Needs love</h2>
              <p className="text-2xl font-bold">{least.join(', ') || 'All even'}</p>
            </section>
          </div>
        )}

        <section className="card lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <h2 className="mb-3 text-sm font-medium text-muted">Days trained per muscle</h2>
          {empty ? (
            <div className="space-y-3">
              <p className="text-muted">No workouts in this range yet.</p>
              <Link href="/" className="btn">Log a workout</Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {counts.map((c) => (
                <li key={c.muscle} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-2">
                  <span>{c.muscle}</span>
                  <span className="h-4 rounded bg-rest-bg" aria-hidden="true">
                    <span className="block h-4 rounded bg-accent" style={{ width: `${(c.count / max) * 100}%` }} />
                  </span>
                  <span className="text-right font-semibold tabular-nums">{c.count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="lg:col-start-2">{children}</div>
      </div>
    </>
  );
}
