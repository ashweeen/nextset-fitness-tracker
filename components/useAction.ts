'use client';

import { useState, useTransition } from 'react';
import type { Result } from '@/app/(app)/actions';

/** Runs a server action and tracks its state, keeping what was typed if it fails. */
export function useAction() {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const run = (action: () => Promise<Result>, success = 'Saved ✓', then?: () => void) =>
    startTransition(async () => {
      setMessage(null);
      try {
        const result = await action();
        setMessage(result.ok ? { ok: true, text: success } : { ok: false, text: result.error });
        if (result.ok) then?.();
      } catch {
        setMessage({ ok: false, text: 'Not saved. Check your connection and try again.' });
      }
    });

  return { pending, message, run, reset: () => setMessage(null) };
}

