import Link from 'next/link';
import CheckInBanner from '@/components/CheckInBanner';
import SuggestionCard from '@/components/SuggestionCard';
import TodayLog from '@/components/TodayLog';
import { weekCount } from '@/lib/attendance';
import { checkInDue, latest, toTarget } from '@/lib/bmi';
import { getLogs, getMeasurements, getSettings } from '@/lib/data';
import { formatDate } from '@/lib/dates';
import { getToday } from '@/lib/session';
import { suggestNext } from '@/lib/suggest';

export default async function TodayPage() {
  const [logs, measurements, settings, today] = await Promise.all([
    getLogs(),
    getMeasurements(),
    getSettings(),
    getToday(),
  ]);
  const count = weekCount(logs, today);
  const goal = settings.weeklyGoal;
  const suggestion = suggestNext(logs, today);
  const log = logs.find((l) => l.date === today);
  const last = latest(measurements);
  const gap = last && settings.targetWeightKg !== null ? toTarget(last.weightKg, settings.targetWeightKg) : null;

  return (
    <>
      <h1 className="text-3xl font-bold">{formatDate(today, { weekday: 'long', day: 'numeric', month: 'short' })}</h1>
      {checkInDue(measurements, today) && <CheckInBanner today={today} />}
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <section className="card space-y-2">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-medium text-muted">This week</h2>
              <Link href="/body#goals" className="-my-3 inline-flex min-h-11 items-center text-sm font-medium text-accent-ink underline">Change goal</Link>
            </div>
            <p className="font-display text-4xl font-bold tabular-nums">{count} of {goal} days</p>
            <div className="flex gap-1.5" aria-hidden="true">
              {Array.from({ length: goal }, (_, i) => (
                <span key={i} className={`h-2 flex-1 rounded-full ${i < count ? 'bg-done' : 'bg-rest-bg'}`} />
              ))}
            </div>
            {count >= goal && <p className="text-sm text-done">Weekly goal reached</p>}
            {gap !== null && (
              <p className="text-sm text-muted">
                {gap === 0 ? 'Target weight reached' : `${Math.abs(gap)} kg to ${gap > 0 ? 'lose' : 'gain'} to your target`}
              </p>
            )}
          </section>
          <SuggestionCard suggestion={suggestion} today={today} />
        </div>
        <TodayLog
          key={today}
          date={today}
          log={log}
          suggested={suggestion.targetDate === today ? suggestion.picks.map((p) => p.muscle) : []}
        />
      </div>
      {logs.length === 0 && <p className="text-muted">Pick what you trained to start your history.</p>}
    </>
  );
}
