'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { clearAuthCookies, setAuthCookies } from '@/lib/session';
import { GraphQLError, wpGraphQL } from '@/lib/graphql';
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

// No tokens: the account can't be used until its email is confirmed.
const REGISTER_USER = `
  mutation RegisterUser($input: RegisterUserInput!) {
    registerUser(input: $input) {
      user {
        databaseId
      }
    }
  }
`;

/** WordPress's error for a correct login to an unconfirmed account (EmailVerification.php). */
const UNVERIFIED_ERROR = 'email-not-verified';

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
  /** Account created; the user has to confirm their email next. */
  registered?: boolean;
};

export type LoginState = {
  errors?: { email?: string[]; password?: string[] };
  message?: string;
  /** Right password, but the email isn't confirmed yet. */
  unverified?: boolean;
};

/**
 * Registers a new user, who then gets an email to confirm their address.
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
    await wpGraphQL(REGISTER_USER, {
      input: { username: email, email, password },
    });
  } catch {
    return {
      message:
        'Could not create account. This email may already be registered.',
    };
  }

  return { registered: true };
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
  } catch (error) {
    if (error instanceof GraphQLError && error.message === UNVERIFIED_ERROR) {
      return {
        unverified: true,
        message: 'Please confirm your email first. Check your inbox for the link.',
      };
    }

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

const VERIFY_EMAIL = `
  mutation VerifyEmail($input: VerifyEmailInput!) {
    verifyEmail(input: $input) {
      success
    }
  }
`;

const RESEND_VERIFICATION_EMAIL = `
  mutation ResendVerificationEmail($input: ResendVerificationEmailInput!) {
    resendVerificationEmail(input: $input) {
      success
    }
  }
`;

export type VerifyEmailState = {
  message?: string;
  done?: boolean;
};

/**
 * Confirms a new account's email with the user ID and token from the link.
 *
 * @param userId The user ID from the link.
 * @param token The token from the link.
 * @returns done when confirmed, or a message.
 */
export async function verifyEmail(
  userId: number,
  token: string,
): Promise<VerifyEmailState> {
  // Tokens are long and random, so this is just a backstop against guessing.
  if (!consume({ key: `verify:${await clientIp()}`, max: 10, windowMs: HOUR })) {
    return { message: TOO_MANY_ATTEMPTS };
  }

  try {
    const data = await wpGraphQL<{ verifyEmail: { success: boolean | null } }>(
      VERIFY_EMAIL,
      { input: { userId, token } },
    );

    if (data.verifyEmail.success) {
      return { done: true };
    }
  } catch {
    return { message: 'Could not confirm your email. Please try again.' };
  }

  return { message: 'This link is invalid or has expired.' };
}

export type ResendVerificationState = {
  message?: string;
  sent?: boolean;
};

/**
 * Emails a new confirmation link. Reports success whether or not the account
 * exists, so it can't be used to find out who is registered.
 *
 * @param email The account's email.
 * @returns sent, or a message.
 */
export async function resendVerification(
  email: string,
): Promise<ResendVerificationState> {
  const parsed = forgotPasswordSchema.safeParse({ email });

  if (!parsed.success) {
    return { message: 'Enter a valid email address.' };
  }

  // Emails per IP, so this can't be used to flood an inbox.
  if (!consume({ key: `resend:${await clientIp()}`, max: 3, windowMs: HOUR })) {
    return { message: TOO_MANY_ATTEMPTS };
  }

  try {
    await wpGraphQL(RESEND_VERIFICATION_EMAIL, {
      input: { email: parsed.data.email },
    });
  } catch {
    return { message: 'Could not send the email. Please try again.' };
  }

  return { sent: true };
}
