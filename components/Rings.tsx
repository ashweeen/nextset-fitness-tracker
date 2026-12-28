/** Concentric progress rings, outermost first. Decorative: always show the numbers as text too. */
export interface Ring {
  value: number; // 0 to 1
  tone: 'days' | 'muscles' | 'danger';
}

const TONE = { days: 'stroke-ring-days', muscles: 'stroke-ring-muscles', danger: 'stroke-danger' };

export default function Rings({ rings, className, width = 11 }: { rings: Ring[]; className: string; width?: number }) {
  return (
    <svg viewBox="0 0 100 100" className={`shrink-0 -rotate-90 ${className}`} aria-hidden="true">
      {rings.map(({ value, tone }, i) => {
        const radius = 50 - width / 2 - i * (width + 1.5);
        const length = 2 * Math.PI * radius;
        return (
          <g key={i} fill="none" strokeWidth={width} className={TONE[tone]}>
            <circle cx="50" cy="50" r={radius} opacity="0.22" />
            {value > 0 && (
              <circle cx="50" cy="50" r={radius} strokeLinecap="round" strokeDasharray={`${Math.min(1, value) * length} ${length}`} />
            )}
          </g>
        );
      })}
    </svg>
  );
}
