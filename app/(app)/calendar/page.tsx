import CalendarView from '@/components/CalendarView';
import { getLogs } from '@/lib/data';
import { getToday } from '@/lib/session';

export default async function CalendarPage() {
  const [logs, today] = await Promise.all([getLogs(), getToday()]);
  return <CalendarView logs={logs} today={today} />;
}
