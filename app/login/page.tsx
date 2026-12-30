import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE, verifyToken } from '@/lib/token';
import LoginForm from './LoginForm';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  const { as } = await searchParams;
  const role = as === 'partner' ? 'partner' : 'owner';
  // Already signed in this way: go straight to the app.
  if (verifyToken((await cookies()).get(SESSION_COOKIE)?.value) === role) redirect('/summary');
  // Keyed so switching between the two never carries over what was typed.
  return <LoginForm key={role} as={role} />;
}
