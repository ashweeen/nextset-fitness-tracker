import type { Muscle } from '@/lib/muscles';

// Original line icons, one per group, so each tile is recognisable at a glance.
const PATHS: Record<Muscle | 'Cardio', string> = {
  Chest: 'M3 7c3-2 6-1 9 1 3-2 6-3 9-1v6c-3 3-6 3-9 1-3 2-6 2-9-1zM12 8v6',
  Back: 'M4 5l8 3 8-3-3 14H7zM12 8v11',
  Biceps: 'M4 18h11c3 0 5-2 5-5s-3-5-6-3l-2 2-2-7H6L4 15z',
  Triceps: 'M5 4l5 1 2 6c3-1 7 0 8 3l-2 6H9L5 12z',
  Shoulders: 'M3 17c0-6 4-9 9-9s9 3 9 9M9 8V5h6v3',
  Legs: 'M8 3h8l1 8-2 10h-3l1-10-2 0-2 10H6L7 11z',
  Abs: 'M7 3h10v14l-5 4-5-4zM12 3v18M7 9h10M7 14h10',
  Cardio: 'M12 20S3 14.5 3 8.5A4.5 4.5 0 0112 6a4.5 4.5 0 019 2.500c0 6-9 11.5-9 11.5zM4 12h4l2-3 3 6 2-3h5',
};

export default function MuscleIcon({ name, className = 'size-6' }: { name: Muscle | 'Cardio'; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
