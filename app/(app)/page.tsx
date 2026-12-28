import Link from 'next/link';
import CheckInBanner from '@/components/CheckInBanner';
import SuggestionCard from '@/components/SuggestionCard';
import TodayLog from '@/components/TodayLog';
import { PageHeader } from '@/components/ui';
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
      <PageHeader title={formatDate(today, { weekday: 'long', day: 'numeric', month: 'short' })} />
      {checkInDue(measurements, today) && <CheckInBanner today={today} />}
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <section data-od-id="week" className="card space-y-2">
            <div className="flex items-baseline justify-between">
              <h2 className="eyebrow">This week</h2>
              <Link href="/body#goals" className="link -my-3 text-sm">Change goal</Link>
            </div>
            <p className="stat">{count} of {goal} days</p>
            <div className="set-bar" aria-hidden="true">
              {Array.from({ length: goal }, (_, i) => (
                <span key={i} data-done={i < count || undefined} />
              ))}
            </div>
            {count >= goal && <p className="text-sm font-medium text-success">Weekly goal reached</p>}
            {gap !== null && (
              <p className="hint">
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
          firstUse={logs.length === 0}
          suggested={suggestion.targetDate === today ? suggestion.picks.map((p) => p.muscle) : []}
        />
      </div>
    </>
  );
}
