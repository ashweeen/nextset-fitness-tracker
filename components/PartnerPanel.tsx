import Link from 'next/link';
import { formatDate } from '@/lib/dates';
import type { DayLog, Measurement, Nudge } from '@/lib/types';
import DayDetails from './DayDetails';
import NudgeButton from './NudgeButton';

interface Props {
  today: string;
  log?: DayLog;
  lastCheckIn: Measurement | null;
  nudges: Nudge[];
}

/** Takes the place of the logging form on the partner's summary. */
export default function PartnerPanel({ today, log, lastCheckIn, nudges }: Props) {
  const weight = nudges.find((n) => n.kind === 'weight');
  return (
    <div className="space-y-4">
      <section data-od-id="partner-today" className="card space-y-3">
        <h2 className="card-title">Today</h2>
        <DayDetails date={today} log={log} asked={nudges.some((n) => n.kind === 'day' && n.date === today)} />
        <Link href="/calendar" className="link">Ask about another day</Link>
      </section>
      <section data-od-id="partner-weight" className="card space-y-3">
        <h2 className="card-title">Weight</h2>
        <p className="text-muted">
          {lastCheckIn
            ? `${lastCheckIn.weightKg} kg on ${formatDate(lastCheckIn.date, { day: 'numeric', month: 'short', year: 'numeric' })}`
            : 'No check-in yet'}
        </p>
        <NudgeButton nudge={weight ?? { kind: 'weight', date: today }} asked={Boolean(weight)} label="Ask for a weigh-in" />
      </section>
    </div>
  );
}
