import Link from 'next/link';
import Rings from './Rings';

interface Props {
  days: number;
  goal: number;
  muscles: number;
  muscleTotal: number;
  note?: string;
  readOnly?: boolean;
}

/** This week at a glance: two rings with their numbers. */
export default function ActivityCard({ days, goal, muscles, muscleTotal, note, readOnly }: Props) {
  return (
    <section data-od-id="week" className="card space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="card-title">This week</h2>
        {!readOnly && <Link href="/body#goals" className="link -my-3 text-sm">Change goal</Link>}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Rings className="size-32" width={12} rings={[{ value: days / goal, tone: 'days' }, { value: muscles / muscleTotal, tone: 'muscles' }]} />
        <dl className="space-y-3">
          <div>
            <dt className="text-sm font-semibold">Gym days</dt>
            <dd className="stat text-ring-days">{days} of {goal} days</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold">Muscle groups</dt>
            <dd className="stat text-ring-muscles">{muscles} of {muscleTotal}</dd>
          </div>
        </dl>
      </div>
      {days >= goal && <p className="text-sm font-semibold text-success">Weekly goal reached</p>}
      {note && <p className="hint">{note}</p>}
    </section>
  );
}
