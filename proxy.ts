import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifyToken } from '@/lib/token';

export function proxy(request: NextRequest) {
  if (verifyToken(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  return NextResponse.redirect(new URL('/welcome', request.url));
}

export const config = {
  // Everything except the welcome and login pages, build assets and the install icons.
  matcher: ['/((?!welcome|login|_next/|manifest.webmanifest|icon.svg|apple-icon|favicon.ico).*)'],
};
