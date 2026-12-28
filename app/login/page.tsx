'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import Icon, { Spinner } from '@/components/Icon';
import { login } from './actions';

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, null);
  // Kept in state so a wrong attempt doesn't wipe what was typed.
  const [passphrase, setPassphrase] = useState('');
  const [visible, setVisible] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (error && !pending) input.current?.select();
  }, [error, pending]);

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <form action={action} className="card w-full max-w-sm space-y-4">
        <h1 className="text-3xl font-bold">NextSet</h1>
        <div className="space-y-1">
          <label htmlFor="passphrase" className="block text-sm font-medium text-muted">Passphrase</label>
          <div className="flex gap-2">
            <input
              ref={input}
              id="passphrase"
              type={visible ? 'text' : 'password'}
              name="passphrase"
              required
              autoComplete="current-password"
              autoCapitalize="none"
              spellCheck={false}
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'passphrase-error' : undefined}
              className="field"
            />
            <button type="button" className="btn !px-3" aria-label="Show passphrase" aria-pressed={visible} onClick={() => setVisible((v) => !v)}>
              <Icon name={visible ? 'eyeOff' : 'eye'} className="size-5" />
            </button>
          </div>
          {error && <p id="passphrase-error" role="alert" className="text-sm text-missed">{error}</p>}
        </div>
        <button className="btn-primary w-full" disabled={pending}>
          {pending && <Spinner />}
          {pending ? 'Checking…' : 'Open'}
        </button>
      </form>
    </main>
  );
}
