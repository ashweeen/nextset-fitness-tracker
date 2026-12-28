import type { DayStatus } from '@/lib/types';
import Icon from './Icon';
import Rings from './Rings';

/** One day as a small ring: closed for a workout, with a symbol for rest and missed days. */
export default function DayRing({ state, muscles, className }: { state: DayStatus | 'blank'; muscles: number; className: string }) {
  return (
    <span aria-hidden="true" className={`relative flex items-center justify-center ${className}`}>
      {state === 'workout' ? (
        <Rings className="size-full" width={14} rings={[{ value: 1, tone: 'days' }, { value: muscles, tone: 'muscles' }]} />
      ) : (
        <>
          <span className={`absolute inset-0 rounded-pill border-4 ${state === 'missed' ? 'border-danger-bg' : 'border-sunken'}`} />
          {state === 'missed' && <Icon name="cross" className="size-3 text-danger" />}
          {state === 'rest' && <Icon name="minus" className="size-3 text-muted" />}
        </>
      )}
    </span>
  );
}
