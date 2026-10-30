import 'server-only';

import { RegisterInput, registerSchema } from '@/lib/validations/auth';
import { wpGraphQL } from '@/lib/graphql';

const REGISTER_USER = `
  mutation RegisterUser($input: RegisterInput!) {
    registerUser(input: $input) {
      user {
        id
        email
        jwtAuthToken
        jwtRefreshToken
      }
    }
  }
`;

type REGISTER_USER_RESPONSE = {
  registerUser: {
    user: {
      id: string;
      email: string;
      jwtAuthToken: string;
      jwtRefreshToken: string;
    };
  };
};

/**
 * Registers a new user with the given input.
 *
 * @param input - The registration input containing email and password.
 * @returns The registered user with authentication tokens.
 * @throws Error if the input is invalid or authentication tokens are missing.
 */
export async function registerUser(input: RegisterInput) {
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    throw new Error('Invalid input');
  }

  const { email, password } = parsed.data;

  const data = await wpGraphQL<REGISTER_USER_RESPONSE>(REGISTER_USER, {
    input: {
      email,
      password,
    },
  });

  const user = data.registerUser.user;

  if (!user.jwtAuthToken || !user.jwtRefreshToken) {
    throw new Error('Authentication tokens are missing');
  }

  return user;
}
