import InsightsView from '@/components/InsightsView';
import SuggestionCard from '@/components/SuggestionCard';
import { getLogs } from '@/lib/data';
import { getToday, requireSession } from '@/lib/session';
import { suggestNext } from '@/lib/suggest';

export default async function InsightsPage() {
  const [role, logs, today] = await Promise.all([requireSession(), getLogs(), getToday()]);
  return (
    <InsightsView logs={logs} today={today} readOnly={role !== 'owner'}>
      <SuggestionCard suggestion={suggestNext(logs, today)} today={today} />
    </InsightsView>
  );
}
