import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { todayIn } from './dates';
import { SESSION_COOKIE, verifyToken, type Role } from './token';

/** Anyone signed in, owner or partner. Use for reading. */
export async function requireSession(): Promise<Role> {
  const role = verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!role) redirect('/');
  return role;
}

/** Use for anything that changes the owner's data. */
export async function requireOwner() {
  if ((await requireSession()) !== 'owner') redirect('/summary');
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
