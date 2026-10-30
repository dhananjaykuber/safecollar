import { NextResponse, type NextRequest } from 'next/server';
import {
  AUTH_COOKIE,
  AUTH_MAX_AGE,
  REFRESH_COOKIE,
  cookieOptions,
  isTokenExpired,
  refreshAuthToken,
} from '@/lib/jwt';

/**
 * Keeps the auth token fresh: when it's missing or expired and a refresh
 * token exists, gets a new one before the page renders.
 */
export async function proxy(request: NextRequest) {
  const authToken = request.cookies.get(AUTH_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  if (!refreshToken || (authToken && !isTokenExpired(authToken))) {
    return NextResponse.next();
  }

  let newToken: string | null;

  try {
    newToken = await refreshAuthToken(refreshToken);
  } catch {
    // WordPress unreachable: keep the session and try again next request.
    return NextResponse.next();
  }

  if (!newToken) {
    // Refresh token rejected (expired or revoked): log the user out.
    request.cookies.delete(AUTH_COOKIE);
    request.cookies.delete(REFRESH_COOKIE);

    const response = NextResponse.next({ request: { headers: request.headers } });
    response.cookies.delete(AUTH_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }

  // Update the request so this render sees the new token, and the response
  // so the browser stores it.
  request.cookies.set(AUTH_COOKIE, newToken);

  const response = NextResponse.next({ request: { headers: request.headers } });
  response.cookies.set(AUTH_COOKIE, newToken, cookieOptions(AUTH_MAX_AGE));
  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico)$).*)',
  ],
};
