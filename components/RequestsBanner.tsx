'use client';

import Link from 'next/link';
import { removeNudge } from '@/app/(app)/actions';
import { formatDate, monthOf } from '@/lib/dates';
import type { Nudge } from '@/lib/types';
import { useAction } from './useAction';

const day = (date: string) => formatDate(date, { weekday: 'short', day: 'numeric', month: 'short' });

/** What the partner has asked the owner to update. Each one goes away once it is done. */
export default function RequestsBanner({ nudges }: { nudges: Nudge[] }) {
  const { pending, error, run } = useAction();
  if (!nudges.length) return null;
  return (
    <section data-od-id="requests" aria-label="Requests from your partner" className="card space-y-1">
      <h2 className="card-title">Your partner asked</h2>
      <ul className="divide-y divide-line">
        {nudges.map((n) => {
          const what = n.kind === 'weight' ? 'Log your weight' : `Update ${day(n.date)}`;
          const href = n.kind === 'weight' ? '/body#check-in' : `/calendar?month=${monthOf(n.date)}&day=${n.date}`;
          return (
            <li key={`${n.kind}-${n.date}`} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className="font-medium">{what}</span>
              <span className="flex gap-2">
                <Link href={href} className="btn" aria-label={what}>Open</Link>
                <button type="button" className="btn" disabled={pending} aria-label={`Dismiss: ${what}`} onClick={() => run(() => removeNudge(n), () => {})}>
                  Dismiss
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      {error && <p role="alert" className="error-text">{error}</p>}
    </section>
  );
}
