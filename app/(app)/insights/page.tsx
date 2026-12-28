import InsightsView from '@/components/InsightsView';
import SuggestionCard from '@/components/SuggestionCard';
import { getLogs } from '@/lib/data';
import { getToday } from '@/lib/session';
import { suggestNext } from '@/lib/suggest';

export default async function InsightsPage() {
  const [logs, today] = await Promise.all([getLogs(), getToday()]);
  return (
    <InsightsView logs={logs} today={today}>
      <SuggestionCard suggestion={suggestNext(logs, today)} today={today} />
    </InsightsView>
  );
}
