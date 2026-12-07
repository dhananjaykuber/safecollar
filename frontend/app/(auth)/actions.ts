'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { clearAuthCookies, setAuthCookies } from '@/lib/session';
import { wpGraphQL } from '@/lib/graphql';
import {
  HOUR,
  MINUTE,
  TOO_MANY_ATTEMPTS,
  clientIp,
  consume,
  isLimited,
  record,
  reset,
  type Limit,
} from '@/lib/rate-limit';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput,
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

/**
 * Failed logins: 5 per email from one IP, and 30 per IP across all emails, in
 * 15 minutes. Counting the email with the IP means nobody can lock a real
 * owner out by failing on purpose.
 */
const loginLimits = (ip: string, email: string): Limit[] => [
  { key: `login:${ip}:${email.toLowerCase()}`, max: 5, windowMs: 15 * MINUTE },
  { key: `login:${ip}`, max: 30, windowMs: 15 * MINUTE },
];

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

  // Sign-ups per IP, so nobody can create accounts in bulk.
  if (!consume({ key: `register:${await clientIp()}`, max: 5, windowMs: HOUR })) {
    return { message: TOO_MANY_ATTEMPTS };
  }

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
  const limits = loginLimits(await clientIp(), email);

  if (isLimited(...limits)) {
    return { message: TOO_MANY_ATTEMPTS };
  }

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
    // Only failures count, so a user who logs in often is never limited.
    record(...limits);
    return { message: 'Invalid email or password.' };
  }

  // Logged in: forget this email's earlier failures.
  reset(limits[0].key);

  redirect('/');
}

/**
 * Logs the user out by clearing the auth cookies.
 */
export async function logout() {
  await clearAuthCookies();
  redirect('/');
}

const SEND_PASSWORD_RESET_EMAIL = `
  mutation SendPasswordResetEmail($input: SendPasswordResetEmailInput!) {
    sendPasswordResetEmail(input: $input) {
      success
    }
  }
`;

const RESET_USER_PASSWORD = `
  mutation ResetUserPassword($input: ResetUserPasswordInput!) {
    resetUserPassword(input: $input) {
      user {
        databaseId
      }
    }
  }
`;

export type ForgotPasswordState = {
  errors?: { email?: string[] };
  message?: string;
  sent?: boolean;
};

/**
 * Emails a password reset link. Reports success whether or not the account
 * exists, so the form can't be used to find out who is registered.
 *
 * @param _prevState The previous state of the form.
 * @param input The email to send the link to.
 * @returns The new state of the form.
 */
export async function requestPasswordReset(
  _prevState: ForgotPasswordState,
  input: ForgotPasswordInput,
): Promise<ForgotPasswordState> {
  const parsed = forgotPasswordSchema.safeParse(input);

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }

  // Reset emails per IP, so the form can't be used to flood inboxes.
  if (!consume({ key: `forgot:${await clientIp()}`, max: 5, windowMs: HOUR })) {
    return { message: TOO_MANY_ATTEMPTS };
  }

  try {
    // WordPress accepts the email as the username.
    await wpGraphQL(SEND_PASSWORD_RESET_EMAIL, {
      input: { username: parsed.data.email },
    });
  } catch {
    return { message: 'Could not send the email. Please try again.' };
  }

  return { sent: true };
}

export type ResetPasswordState = {
  errors?: { password?: string[]; confirmPassword?: string[] };
  message?: string;
  done?: boolean;
};

/**
 * Sets a new password using the key and login from the reset link.
 *
 * @param key The reset key from the link.
 * @param login The user login from the link.
 * @param _prevState The previous state of the form.
 * @param input The new password, twice.
 * @returns The new state of the form.
 */
export async function resetPassword(
  key: string,
  login: string,
  _prevState: ResetPasswordState,
  input: ResetPasswordInput,
): Promise<ResetPasswordState> {
  const parsed = resetPasswordSchema.safeParse(input);

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }

  // Reset attempts per IP. Keys are long and random, so this is just a backstop.
  if (!consume({ key: `reset:${await clientIp()}`, max: 10, windowMs: HOUR })) {
    return { message: TOO_MANY_ATTEMPTS };
  }

  try {
    await wpGraphQL(RESET_USER_PASSWORD, {
      input: { key, login, password: parsed.data.password },
    });
  } catch {
    return { message: 'This link is invalid or has expired.' };
  }

  return { done: true };
}
