import 'server-only';

import { cookies } from 'next/headers';
import { wpGraphQL } from '@/lib/graphql';
import {
  AUTH_COOKIE,
  AUTH_MAX_AGE,
  REFRESH_COOKIE,
  REFRESH_MAX_AGE,
  cookieOptions,
} from '@/lib/jwt';

/**
 * Stores both tokens in httpOnly cookies.
 * Only works in Server Actions and Route Handlers.
 */
export async function setAuthCookies(authToken: string, refreshToken: string) {
  const cookieStore = await cookies();

  cookieStore.set(AUTH_COOKIE, authToken, cookieOptions(AUTH_MAX_AGE));
  cookieStore.set(REFRESH_COOKIE, refreshToken, cookieOptions(REFRESH_MAX_AGE));
}

/**
 * Removes both auth cookies (logout).
 */
export async function clearAuthCookies() {
  const cookieStore = await cookies();

  cookieStore.delete(AUTH_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
}

/**
 * The current auth token, kept fresh by proxy.ts.
 */
export async function getAuthToken(): Promise<string | undefined> {
  const cookieStore = await cookies();

  return cookieStore.get(AUTH_COOKIE)?.value;
}

const VIEWER = `
  query Viewer {
    viewer {
      id
      databaseId
      email
      firstName
      lastName
    }
  }
`;

export type CurrentUser = {
  /** GraphQL ID, used by updateUser. */
  id: string;
  databaseId: number;
  email: string;
  firstName: string | null;
  lastName: string | null;
};

/**
 * The logged-in user, or null when logged out or the token is invalid.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = await getAuthToken();

  if (!token) {
    return null;
  }

  try {
    const data = await wpGraphQL<{ viewer: CurrentUser | null }>(
      VIEWER,
      {},
      { token },
    );

    return data.viewer;
  } catch {
    return null;
  }
}
