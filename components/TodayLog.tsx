'use client';

import { useEffect, useRef, useState } from 'react';
import type { Muscle } from '@/lib/muscles';
import type { DayLog } from '@/lib/types';
import DayEditor from './DayEditor';
import Icon from './Icon';

const TITLE = { workout: 'Workout logged', rest: 'Rest day', missed: 'Skipped today' };

interface Props {
  date: string;
  log?: DayLog;
  suggested: Muscle[];
  firstUse: boolean;
}

export default function TodayLog({ date, log, suggested, firstUse }: Props) {
  const [editing, setEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const summary = Boolean(log) && !editing;

  // The editor disappears after saving, so keep keyboard users where they were.
  useEffect(() => {
    if (summary && restoreFocus.current) {
      restoreFocus.current = false;
      editButton.current?.focus();
    }
  }, [summary]);

  if (summary && log) {
    return (
      <section data-od-id="today-summary" className="card space-y-3">
        <h2 className="card-title flex items-center gap-2">
          {TITLE[log.status]}
          {log.status === 'workout' && <Icon name="check" className="size-6 text-success" />}
        </h2>
        {log.status === 'workout' && (
          <p className="text-muted">{[...log.muscles, ...(log.cardio ? ['Cardio'] : [])].join(' · ')}</p>
        )}
        <button ref={editButton} className="btn" onClick={() => setEditing(true)}>Edit</button>
      </section>
    );
  }

  return (
    <section id="log" data-od-id="today-log" className="card space-y-3">
      <h2 className="card-title">What did you train?</h2>
      {firstUse && <p className="hint">Pick muscles and save to start your history. Your calendar and suggestions build from there.</p>}
      <DayEditor
        date={date}
        log={log}
        suggested={suggested}
        onSaved={() => {
          restoreFocus.current = true;
          setEditing(false);
        }}
      />
      {log && <button className="btn w-full" onClick={() => setEditing(false)}>Cancel</button>}
    </section>
  );
}
