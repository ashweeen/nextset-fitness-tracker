'use client';

import { addNudge, removeNudge } from '@/app/(app)/actions';
import type { Nudge } from '@/lib/types';
import { Spinner } from './Icon';
import { useToast } from './Toast';
import { useAction } from './useAction';

/** The partner's one control: ask for an update, or take the request back. */
export default function NudgeButton({ nudge, asked, label }: { nudge: Nudge; asked: boolean; label: string }) {
  const { pending, error, run } = useAction();
  const toast = useToast();

  return (
    <div className="space-y-2">
      {asked && <p className="hint">Request sent. They&apos;ll see it when they open NextSet.</p>}
      <button
        type="button"
        className="btn w-full"
        disabled={pending}
        onClick={() =>
          run(
            () => (asked ? removeNudge(nudge) : addNudge(nudge)),
            () => toast(asked ? 'Request withdrawn' : 'Request sent'),
          )
        }
      >
        {pending && <Spinner />}
        {asked ? 'Withdraw request' : label}
      </button>
      {error && <p role="alert" className="error-text">{error}</p>}
    </div>
  );
}
