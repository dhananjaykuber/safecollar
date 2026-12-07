'use server';

import { refresh } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { wpGraphQL } from '@/lib/graphql';
import {
  MINUTE,
  TOO_MANY_ATTEMPTS,
  isLimited,
  record,
  type Limit,
} from '@/lib/rate-limit';
import { getAuthToken, getCurrentUser, setAuthCookies } from '@/lib/session';
import {
  changePasswordSchema,
  profileSchema,
  type ChangePasswordInput,
  type ProfileInput,
} from '@/lib/validations/profile';

const UPDATE_USER = `
  mutation UpdateUser($input: UpdateUserInput!) {
    updateUser(input: $input) {
      user {
        databaseId
      }
    }
  }
`;

const LOGIN = `
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      authToken
      refreshToken
    }
  }
`;

type LoginResponse = {
  login: { authToken: string | null; refreshToken: string | null };
};

export type ProfileState = {
  errors?: Partial<Record<keyof ProfileInput, string[]>>;
  message?: string;
  success?: boolean;
};

/**
 * Updates the logged-in user's name.
 *
 * @param _prevState The previous state of the form.
 * @param input First and last name.
 * @returns The new state of the form.
 */
export async function updateProfile(
  _prevState: ProfileState,
  input: ProfileInput,
): Promise<ProfileState> {
  const parsed = profileSchema.safeParse(input);

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }

  const [user, token] = await Promise.all([getCurrentUser(), getAuthToken()]);

  if (!user || !token) {
    redirect('/login');
  }

  const { firstName, lastName } = parsed.data;

  try {
    await wpGraphQL(
      UPDATE_USER,
      {
        input: {
          id: user.id,
          firstName,
          lastName,
          displayName: `${firstName} ${lastName}`.trim(),
        },
      },
      { token },
    );
  } catch {
    return { message: 'Could not save your details. Please try again.' };
  }

  // Re-render the page so the header shows the new name.
  refresh();

  return { success: true };
}

export type ChangePasswordState = {
  errors?: Partial<Record<keyof ChangePasswordInput, string[]>>;
  message?: string;
  success?: boolean;
};

/**
 * Changes the logged-in user's password and logs out their other devices.
 * This device stays logged in with fresh tokens.
 *
 * @param _prevState The previous state of the form.
 * @param input The current password and the new one, twice.
 * @returns The new state of the form.
 */
export async function changePassword(
  _prevState: ChangePasswordState,
  input: ChangePasswordInput,
): Promise<ChangePasswordState> {
  const parsed = changePasswordSchema.safeParse(input);

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }

  const [user, token] = await Promise.all([getCurrentUser(), getAuthToken()]);

  if (!user || !token) {
    redirect('/login');
  }

  const { currentPassword, newPassword } = parsed.data;

  // Someone using a stolen session could otherwise guess the current password.
  const limit: Limit = {
    key: `change-password:${user.databaseId}`,
    max: 5,
    windowMs: 15 * MINUTE,
  };

  if (isLimited(limit)) {
    return { message: TOO_MANY_ATTEMPTS };
  }

  // WordPress doesn't ask for the current password, so check it by logging in.
  try {
    await wpGraphQL<LoginResponse>(LOGIN, {
      input: { username: user.email, password: currentPassword },
    });
  } catch {
    record(limit);
    return { errors: { currentPassword: ['Current password is incorrect'] } };
  }

  try {
    await wpGraphQL(
      UPDATE_USER,
      {
        input: {
          id: user.id,
          password: newPassword,
          // New JWT secret: refresh tokens on other devices stop working
          // (see JwtSessions.php in the plugin).
          refreshJwtUserSecret: true,
        },
      },
      { token },
    );
  } catch {
    return { message: 'Could not change your password. Please try again.' };
  }

  // The old refresh token is now invalid, so log this device in again.
  try {
    const data = await wpGraphQL<LoginResponse>(LOGIN, {
      input: { username: user.email, password: newPassword },
    });
    const { authToken, refreshToken } = data.login;

    if (authToken && refreshToken) {
      await setAuthCookies(authToken, refreshToken);
    }
  } catch {
    // The password did change; the user can simply log in again.
  }

  return { success: true };
}
