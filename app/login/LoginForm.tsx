'use client';

import Link from 'next/link';
import { useActionState, useEffect, useRef, useState } from 'react';
import Icon, { Spinner } from '@/components/Icon';
import SlowNotice from '@/components/SlowNotice';
import { FullPage } from '@/components/ui';
import type { Role } from '@/lib/token';
import { login } from './actions';

export default function LoginForm({ as }: { as: Role }) {
  const [error, action, pending] = useActionState(login, null);
  // Kept in state so a wrong attempt doesn't wipe what was typed.
  const [passphrase, setPassphrase] = useState('');
  const [visible, setVisible] = useState(false);
  const [missing, setMissing] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const message = missing ? 'Enter your passphrase' : error;

  useEffect(() => {
    if (error && !pending) input.current?.select();
  }, [error, pending]);

  return (
    <FullPage>
      <form
        action={action}
        noValidate
        className="space-y-4"
        onSubmit={(e) => {
          if (passphrase) return;
          e.preventDefault();
          setMissing(true);
          input.current?.focus();
        }}
      >
        <input type="hidden" name="as" value={as} />
        <h1 className="card-title">{as === 'partner' ? 'Partner sign in' : 'Sign in'}</h1>
        <div className="space-y-1">
          <label htmlFor="passphrase" className="label">Passphrase</label>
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
              onChange={(e) => {
                setPassphrase(e.target.value);
                setMissing(false);
              }}
              aria-invalid={message ? true : undefined}
              aria-describedby={message ? 'passphrase-error' : undefined}
              className="field"
            />
            <button type="button" className="btn !px-3" aria-label="Show passphrase" aria-pressed={visible} onClick={() => setVisible((v) => !v)}>
              <Icon name={visible ? 'eyeOff' : 'eye'} className="size-5" />
            </button>
          </div>
          {message && <p id="passphrase-error" role="alert" className="error-text">{message}</p>}
        </div>
        <button className="btn-primary w-full" disabled={pending}>
          {pending && <Spinner />}
          {pending ? 'Checking…' : 'Open'}
        </button>
        <SlowNotice active={pending} />
      </form>
      <Link href="/welcome" className="link">Back</Link>
    </FullPage>
  );
}
