import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import Rings from '@/components/Rings';
import { FullPage } from '@/components/ui';
import { SESSION_COOKIE, verifyToken } from '@/lib/token';

/** The front door for anyone signed out. Shows nothing from the owner's history. */
export default async function WelcomePage() {
  if (verifyToken((await cookies()).get(SESSION_COOKIE)?.value)) redirect('/');

  return (
    <FullPage>
      <Rings className="mx-auto size-32" width={12} rings={[{ value: 0.75, tone: 'days' }, { value: 0.6, tone: 'muscles' }]} />
      <div className="space-y-1 text-center">
        <h1 className="page-title">Show up. Stay balanced.</h1>
        <p className="text-muted">Workouts, muscle balance and weight in one place.</p>
      </div>
      <div className="space-y-2">
        <Link href="/login" className="btn-primary w-full">My workouts</Link>
        <p className="hint text-center">Log and edit your own history.</p>
      </div>
      <div className="space-y-2">
        <Link href="/login?as=partner" className="btn w-full">Partner view</Link>
        <p className="hint text-center">Look, and ask your partner for updates.</p>
      </div>
    </FullPage>
  );
}
