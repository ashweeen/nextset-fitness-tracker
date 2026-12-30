import type { DayLog } from '@/lib/types';
import NudgeButton from './NudgeButton';

const TITLE = { workout: 'Workout', rest: 'Rest day', missed: 'Skipped' };

/** A day as the partner sees it: what was logged, and a way to ask for an update. */
export default function DayDetails({ date, log, asked }: { date: string; log?: DayLog; asked: boolean }) {
  return (
    <div className="space-y-3">
      <p className="font-semibold">{log ? TITLE[log.status] : 'Nothing logged'}</p>
      {log?.status === 'workout' && (
        <p className="text-muted">{[...log.muscles, ...(log.cardio ? ['Cardio'] : [])].join(' · ')}</p>
      )}
      <NudgeButton nudge={{ kind: 'day', date }} asked={asked} label={log ? 'Ask to correct this day' : 'Ask to update this day'} />
    </div>
  );
}
