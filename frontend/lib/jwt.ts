import { GraphQLError, wpGraphQL } from '@/lib/graphql';

export const AUTH_COOKIE = 'authToken';
export const REFRESH_COOKIE = 'refreshToken';

// Auth token lives 5 minutes (WPGraphQL JWT default); refresh token 30 days.
export const AUTH_MAX_AGE = 60 * 5;
export const REFRESH_MAX_AGE = 60 * 60 * 24 * 30;

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}

/**
 * Whether a JWT is expired (or expires within 30 seconds).
 * Unreadable tokens count as expired.
 */
export function isTokenExpired(token: string): boolean {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload));
    return Date.now() >= exp * 1000 - 30_000;
  } catch {
    return true;
  }
}

const REFRESH_AUTH_TOKEN = `
  mutation RefreshAuthToken($refreshToken: String!) {
    refreshJwtAuthToken(input: { jwtRefreshToken: $refreshToken }) {
      authToken
    }
  }
`;

/**
 * Gets a new auth token using the refresh token.
 * Returns null if the refresh token is rejected; throws if WordPress can't be reached.
 */
export async function refreshAuthToken(
  refreshToken: string,
): Promise<string | null> {
  try {
    const data = await wpGraphQL<{
      refreshJwtAuthToken: { authToken: string | null } | null;
    }>(REFRESH_AUTH_TOKEN, { refreshToken });

    return data.refreshJwtAuthToken?.authToken ?? null;
  } catch (error) {
    // Rejected by WordPress: the caller logs the user out.
    if (error instanceof GraphQLError) {
      return null;
    }

    // Unreachable: let the caller keep the session.
    throw error;
  }
}
