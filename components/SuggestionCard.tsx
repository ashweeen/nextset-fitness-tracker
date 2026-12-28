import type { Suggestion } from '@/lib/suggest';

export default function SuggestionCard({ suggestion, today }: { suggestion: Suggestion; today: string }) {
  const { picks, targetDate } = suggestion;
  return (
    <section data-od-id="next-up" className="card">
      <h2 className="eyebrow">
        {targetDate === today ? 'Next up today' : 'Next up tomorrow'}
      </h2>
      {picks.length ? (
        <>
          <p className="stat">{picks.map((p) => p.muscle).join(' + ')}</p>
          <ul className="hint mt-1">
            {picks.map((p) => (
              <li key={p.muscle}>
                {p.muscle}: {p.daysSince === null ? 'not logged yet' : `${p.daysSince} days since last trained`}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="stat">Recovery day. Rest up.</p>
      )}
    </section>
  );
}
