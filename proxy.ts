import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifyToken } from '@/lib/token';

export function proxy(request: NextRequest) {
  // The landing page is public.
  if (request.nextUrl.pathname === '/') return NextResponse.next();
  if (verifyToken(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  return NextResponse.redirect(new URL('/', request.url));
}

export const config = {
  // Everything except the login page, build assets and the install icons.
  matcher: ['/((?!login|_next/|manifest.webmanifest|icon.svg|apple-icon|favicon.ico).*)'],
};
