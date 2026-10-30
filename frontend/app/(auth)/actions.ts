'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { clearAuthCookies, setAuthCookies } from '@/lib/session';
import { wpGraphQL } from '@/lib/graphql';
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from '@/lib/validations/auth';

const REGISTER_USER = `
  mutation RegisterUser($input: RegisterUserInput!) {
    registerUser(input: $input) {
      user {
        jwtAuthToken
        jwtRefreshToken
      }
    }
  }
`;

type RegisterUserResponse = {
  registerUser: {
    user: {
      jwtAuthToken: string | null;
      jwtRefreshToken: string | null;
    };
  };
};

const LOGIN_USER = `
  mutation LoginUser($input: LoginInput!) {
    login(input: $input) {
      authToken
      refreshToken
    }
  }
`;

type LoginUserResponse = {
  login: {
    authToken: string | null;
    refreshToken: string | null;
  };
};

export type RegisterState = {
  errors?: { email?: string[]; password?: string[] };
  message?: string;
};

export type LoginState = RegisterState;

/**
 * Registers a new user, stores their auth tokens in cookies and redirects home.
 * Returns field errors or a message when registration fails.
 *
 * @param _prevState The previous state of the registration form.
 * @param input The input containing the email and password.
 * @returns The new state of the registration form, including any errors or messages.
 */
export async function registerUser(
  _prevState: RegisterState,
  input: RegisterInput,
): Promise<RegisterState> {
  const parsed = registerSchema.safeParse({
    email: input.email,
    password: input.password,
  });

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }

  const { email, password } = parsed.data;

  try {
    const data = await wpGraphQL<RegisterUserResponse>(REGISTER_USER, {
      input: { username: email, email, password },
    });

    const { jwtAuthToken, jwtRefreshToken } = data.registerUser.user;

    if (!jwtAuthToken || !jwtRefreshToken) {
      return { message: 'Account created, but login failed. Please log in.' };
    }

    await setAuthCookies(jwtAuthToken, jwtRefreshToken);
  } catch {
    return {
      message:
        'Could not create account. This email may already be registered.',
    };
  }

  // Outside try/catch: redirect() works by throwing.
  redirect('/');
}

/**
 * Logs a user in, stores their auth tokens in cookies and redirects home.
 * Returns field errors or a message when login fails.
 *
 * @param _prevState The previous state of the login form.
 * @param input The input containing the email and password.
 * @returns The new state of the login form, including any errors or messages.
 */
export async function loginUser(
  _prevState: LoginState,
  input: LoginInput,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: input.email,
    password: input.password,
  });

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }

  const { email, password } = parsed.data;

  try {
    // WordPress accepts the email as the username.
    const data = await wpGraphQL<LoginUserResponse>(LOGIN_USER, {
      input: { username: email, password },
    });

    const { authToken, refreshToken } = data.login;

    if (!authToken || !refreshToken) {
      return { message: 'Login failed. Please try again.' };
    }

    await setAuthCookies(authToken, refreshToken);
  } catch {
    return { message: 'Invalid email or password.' };
  }

  redirect('/');
}

/**
 * Logs the user out by clearing the auth cookies.
 */
export async function logout() {
  await clearAuthCookies();
  redirect('/');
}
