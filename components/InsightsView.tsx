'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { EmptyState, PageHeader } from './ui';
import { mostAndLeast, muscleCounts, type Range } from '@/lib/stats';
import type { DayLog } from '@/lib/types';

const RANGES: { value: Range; label: string }[] = [
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
  { value: 'all', label: 'All' },
];

export default function InsightsView({ logs, today, readOnly, children }: { logs: DayLog[]; today: string; readOnly: boolean; children: React.ReactNode }) {
  // The range lives in the address, so reload and Back keep your choice.
  const param = useSearchParams().get('range');
  const range: Range = param === 'all' ? 'all' : param === '90' ? 90 : 30;
  const counts = muscleCounts(logs, today, range);
  const { most, least } = mostAndLeast(counts);
  const max = Math.max(1, ...counts.map((c) => c.count));
  const empty = counts.every((c) => c.count === 0);

  return (
    <>
      <PageHeader title="Trends">
        <div role="group" aria-label="Time range" className="segmented">
          {RANGES.map((r) => (
            <button
              key={r.value}
              aria-pressed={range === r.value}
              onClick={() => window.history.replaceState(null, '', `?range=${r.value}`)}
            >
              {r.label}
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        {!empty && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-start-2 lg:row-start-1 lg:grid-cols-1">
            <section data-od-id="most-trained" className="card">
              <h2 className="eyebrow">Most trained</h2>
              <p className="stat text-ring-muscles">{most.join(', ') || 'All even'}</p>
            </section>
            <section data-od-id="needs-love" className="card">
              <h2 className="eyebrow">Needs love</h2>
              <p className={least.length > 2 ? 'card-title text-ring-days' : 'stat text-ring-days'}>{least.join(', ') || 'All even'}</p>
            </section>
          </div>
        )}

        <section data-od-id="muscle-balance" className="card lg:col-start-1 lg:row-span-2 lg:row-start-1">
          {!empty && <h2 className="card-title mb-3">Days trained per muscle</h2>}
          {empty ? (
            <EmptyState title="Nothing to compare yet" action={!readOnly && <Link href="/summary" className="btn-primary">Log a workout</Link>}>
              {readOnly ? 'No workouts in this range yet.' : 'No workouts in this range. Log one and your muscle balance shows up here.'}
            </EmptyState>
          ) : (
            <ul className="space-y-3">
              {counts.map((c) => (
                <li key={c.muscle} className="grid grid-cols-[6rem_minmax(0,1fr)_2rem] items-center gap-2">
                  <span>{c.muscle}</span>
                  <span className="h-4 rounded-pill bg-sunken" aria-hidden="true">
                    <span className="block h-4 rounded-pill bg-data" style={{ width: `${(c.count / max) * 100}%` }} />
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
