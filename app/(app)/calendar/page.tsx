import CalendarView from '@/components/CalendarView';
import { getLogs, getNudges } from '@/lib/data';
import { getToday, requireSession } from '@/lib/session';

export default async function CalendarPage() {
  const [role, logs, nudges, today] = await Promise.all([requireSession(), getLogs(), getNudges(), getToday()]);
  const asked = nudges.filter((n) => n.kind === 'day').map((n) => n.date);
  return <CalendarView logs={logs} today={today} readOnly={role !== 'owner'} asked={asked} />;
}
