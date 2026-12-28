const PATHS = {
  check: 'M20 6L9 17l-5-5',
  cross: 'M18 6L6 18M6 6l12 12',
  minus: 'M5 12h14',
  star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z',
  left: 'M15 18l-6-6 6-6',
  right: 'M9 18l6-6-6-6',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  eyeOff: 'M3 3l18 18M10.6 5.1A10.9 10.9 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.1 3.9M6.5 6.6C3.6 8.5 2 12 2 12s3.6 7 10 7a9.7 9.7 0 005.4-1.6',
};

/** Decorative: always pair it with visible text or a label on the control. */
export default function Icon({ name, className = 'size-4' }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`inline-block shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

export const Spinner = () => (
  <span aria-hidden="true" className="inline-block size-4 animate-spin rounded-pill border-2 border-current border-r-transparent motion-reduce:animate-none" />
);
