import type { Suggestion } from '@/lib/suggest';

export default function SuggestionCard({ suggestion, today }: { suggestion: Suggestion; today: string }) {
  const { picks, targetDate } = suggestion;
  return (
    <section className="card">
      <h2 className="text-sm font-medium text-muted">
        {targetDate === today ? 'Next up today' : 'Next up tomorrow'}
      </h2>
      {picks.length ? (
        <>
          <p className="font-display text-3xl font-bold">{picks.map((p) => p.muscle).join(' + ')}</p>
          <ul className="mt-1 text-sm text-muted">
            {picks.map((p) => (
              <li key={p.muscle}>
                {p.muscle}: {p.daysSince === null ? 'not logged yet' : `${p.daysSince} days since last trained`}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="font-display text-3xl font-bold">Recovery day. Rest up.</p>
      )}
    </section>
  );
}
