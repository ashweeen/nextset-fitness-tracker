import { dayState, trackingStart } from '@/lib/attendance';
import { formatDate } from '@/lib/dates';
import { MUSCLES } from '@/lib/muscles';
import type { DayLog } from '@/lib/types';
import DayRing from './DayRing';

export default function WeekStrip({ dates, logs, today }: { dates: string[]; logs: DayLog[]; today: string }) {
  const byDate = new Map(logs.map((l) => [l.date, l]));
  const start = trackingStart(logs);
  return (
    <ol aria-label="This week by day" className="grid grid-cols-7 text-center">
      {dates.map((date) => {
        const log = byDate.get(date);
        const state = dayState(date, log, start, today);
        const words = state === 'blank' ? 'nothing logged' : state;
        return (
          <li key={date} className="flex min-w-0 flex-col items-center gap-1">
            <span aria-hidden="true" className={`flex size-6 items-center justify-center rounded-pill text-xs font-bold ${date === today ? 'bg-ring-days text-bg' : 'text-muted'}`}>
              {formatDate(date, { weekday: 'narrow' })}
            </span>
            <DayRing state={state} muscles={(log?.muscles.length ?? 0) / MUSCLES.length} className="size-10 max-w-full" />
            <span className="sr-only">{formatDate(date, { weekday: 'long' })}: {words}</span>
          </li>
        );
      })}
    </ol>
  );
}
