'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { wpGraphQL } from '@/lib/graphql';
import { registerSchema, type RegisterInput } from '@/lib/validations/auth';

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

export type RegisterState = {
  errors?: { email?: string[]; password?: string[] };
  message?: string;
};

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

    const cookieStore = await cookies();
    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/',
    };

    cookieStore.set('authToken', jwtAuthToken, options);
    cookieStore.set('refreshToken', jwtRefreshToken, options);
  } catch {
    return {
      message:
        'Could not create account. This email may already be registered.',
    };
  }

  // Outside try/catch: redirect() works by throwing.
  redirect('/');
}
