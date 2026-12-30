'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { query } from '@/lib/db';
import { createToken, roleForPassphrase, SESSION_COOKIE, SESSION_SECONDS } from '@/lib/token';

const MAX_ATTEMPTS = 5;

export async function login(_: string | null, form: FormData): Promise<string | null> {
  // Record the attempt before checking it, so parallel guesses cannot slip past the limit.
  await query(`delete from login_attempts where attempted_at < now() - interval '15 minutes'`);
  const [{ id }] = await query('insert into login_attempts default values returning id');
  const [{ count }] = await query('select count(*) as count from login_attempts where id <= $1', [id]);
  if (Number(count) > MAX_ATTEMPTS) {
    await query('delete from login_attempts where id = $1', [id]); // don't extend the lockout
    return 'Too many attempts. Try again in 15 minutes.';
  }

  const role = roleForPassphrase(String(form.get('passphrase') ?? ''));
  // The passphrase has to match the door that was chosen, so nobody lands in the other view.
  if (!role || role !== form.get('as')) return 'Wrong passphrase';

  // Only the owner resets the count. Otherwise the partner could sign in between guesses
  // and keep guessing the owner's passphrase.
  if (role === 'owner') await query('delete from login_attempts');
  else await query('delete from login_attempts where id = $1', [id]);
  (await cookies()).set(SESSION_COOKIE, createToken(role), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_SECONDS,
  });
  redirect('/summary');
}
