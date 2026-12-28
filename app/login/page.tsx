'use client';

import { useActionState } from 'react';
import { login } from './actions';

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <form action={action} className="card w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold">Fitness Tracker</h1>
        <label className="block space-y-1">
          <span className="text-sm text-muted">Passphrase</span>
          <input type="password" name="passphrase" required autoComplete="current-password" className="field" />
        </label>
        {error && <p role="alert" className="text-sm text-missed">{error}</p>}
        <button className="btn-primary w-full" disabled={pending}>
          {pending ? 'Checking…' : 'Open'}
        </button>
      </form>
    </main>
  );
}
