'use client';

import { useState, useTransition } from 'react';
import type { Result } from '@/app/(app)/actions';

/** Runs a server action. Errors are returned for display next to the form; what was typed is kept. */
export function useAction() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const run = (action: () => Promise<Result>, onSuccess: () => void) =>
    startTransition(async () => {
      setError(null);
      try {
        const result = await action();
        if (result.ok) onSuccess();
        else setError(result.error);
      } catch {
        setError('Not saved. Check your connection and try again.');
      }
    });

  return { pending, error, run, clearError: () => setError(null) };
}
