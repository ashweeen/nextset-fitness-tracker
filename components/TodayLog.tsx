'use client';

import { useState } from 'react';
import type { Muscle } from '@/lib/muscles';
import type { DayLog } from '@/lib/types';
import DayEditor from './DayEditor';

const TITLE = { workout: 'Workout logged ✓', rest: 'Rest day', missed: 'Skipped today' };

export default function TodayLog({ date, log, suggested }: { date: string; log?: DayLog; suggested: Muscle[] }) {
  const [editing, setEditing] = useState(false);

  if (log && !editing) {
    return (
      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">{TITLE[log.status]}</h2>
        {log.status === 'workout' && (
          <p className="text-muted">{[...log.muscles, ...(log.cardio ? ['Cardio'] : [])].join(' · ')}</p>
        )}
        <button className="btn" onClick={() => setEditing(true)}>Edit</button>
      </section>
    );
  }

  return (
    <section className="card space-y-3">
      <h2 className="text-lg font-semibold">What did you train?</h2>
      <DayEditor date={date} log={log} suggested={suggested} onSaved={() => setEditing(false)} />
    </section>
  );
}
