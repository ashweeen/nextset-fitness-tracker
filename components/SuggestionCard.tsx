import type { Suggestion } from '@/lib/suggest';
import MuscleIcon from './MuscleIcon';

export default function SuggestionCard({ suggestion, today }: { suggestion: Suggestion; today: string }) {
  const { picks, targetDate } = suggestion;
  return (
    <section data-od-id="next-up" className="card">
      <h2 className="card-title">{targetDate === today ? 'Next up today' : 'Next up tomorrow'}</h2>
      {picks.length ? (
        <>
          <p className="stat mt-1 text-accent">{picks.map((p) => p.muscle).join(' + ')}</p>
          <ul className="mt-3 divide-y divide-line">
            {picks.map((p) => (
              <li key={p.muscle} className="flex items-center gap-3 py-2">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-pill bg-success-bg text-accent">
                  <MuscleIcon name={p.muscle} />
                </span>
                <span>
                  <span className="block font-semibold">{p.muscle}</span>
                  <span className="hint">{p.daysSince === null ? 'Not logged yet' : `${p.daysSince} days since last trained`}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="stat mt-1">Recovery day. Rest up.</p>
      )}
    </section>
  );
}
