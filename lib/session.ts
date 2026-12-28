import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { todayIn } from './dates';
import { SESSION_COOKIE, verifyToken } from './token';

export async function requireSession() {
  if (!verifyToken((await cookies()).get(SESSION_COOKIE)?.value)) redirect('/login');
}

/** Today in the browser's time zone (stored in a cookie), so late workouts land on the right day. */
export async function getToday(): Promise<string> {
  const zone = (await cookies()).get('tz')?.value;
  try {
    return todayIn(zone ? decodeURIComponent(zone) : 'UTC');
  } catch {
    return todayIn('UTC');
  }
}
