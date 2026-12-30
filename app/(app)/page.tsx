import ActivityCard from '@/components/ActivityCard';
import CheckInBanner from '@/components/CheckInBanner';
import PartnerPanel from '@/components/PartnerPanel';
import RequestsBanner from '@/components/RequestsBanner';
import SuggestionCard from '@/components/SuggestionCard';
import TodayLog from '@/components/TodayLog';
import WeekStrip from '@/components/WeekStrip';
import { PageHeader } from '@/components/ui';
import { weekCount, weekDates, weekMuscles } from '@/lib/attendance';
import { checkInDue, latest, toTarget } from '@/lib/bmi';
import { getLogs, getMeasurements, getNudges, getSettings } from '@/lib/data';
import { formatDate } from '@/lib/dates';
import { MUSCLES } from '@/lib/muscles';
import { getToday, requireSession } from '@/lib/session';
import { suggestNext } from '@/lib/suggest';

export default async function TodayPage() {
  const [role, logs, measurements, settings, nudges, today] = await Promise.all([
    requireSession(),
    getLogs(),
    getMeasurements(),
    getSettings(),
    getNudges(),
    getToday(),
  ]);
  const owner = role === 'owner';
  const suggestion = suggestNext(logs, today);
  const log = logs.find((l) => l.date === today);
  const last = latest(measurements);
  const gap = last && settings.targetWeightKg !== null ? toTarget(last.weightKg, settings.targetWeightKg) : null;
  const note =
    gap === null ? undefined : gap === 0 ? 'Target weight reached' : `${Math.abs(gap)} kg to ${gap > 0 ? 'lose' : 'gain'} to ${owner ? 'your' : 'the'} target`;

  return (
    <>
      <PageHeader title="Summary" date={formatDate(today, { weekday: 'long', day: 'numeric', month: 'long' })} />
      <WeekStrip dates={weekDates(today)} logs={logs} today={today} />
      {owner && <RequestsBanner nudges={nudges} />}
      {owner && !log && (
        <a href="#log" className="btn-primary w-full md:hidden">Log today&apos;s workout</a>
      )}
      {owner && checkInDue(measurements, today) && <CheckInBanner today={today} />}
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <ActivityCard days={weekCount(logs, today)} goal={settings.weeklyGoal} muscles={weekMuscles(logs, today)} muscleTotal={MUSCLES.length} note={note} readOnly={!owner} />
          <SuggestionCard suggestion={suggestion} today={today} />
        </div>
        {owner ? (
          <TodayLog
            key={today}
            date={today}
            log={log}
            firstUse={logs.length === 0}
            suggested={suggestion.targetDate === today ? suggestion.picks.map((p) => p.muscle) : []}
          />
        ) : (
          <PartnerPanel today={today} log={log} lastCheckIn={last} nudges={nudges} />
        )}
      </div>
    </>
  );
}
