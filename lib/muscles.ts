export const MUSCLES = ['Chest', 'Back', 'Biceps', 'Triceps', 'Shoulders', 'Legs', 'Abs'] as const;

export type Muscle = (typeof MUSCLES)[number];
