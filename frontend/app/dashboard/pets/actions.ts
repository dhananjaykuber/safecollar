'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { wpGraphQL } from '@/lib/graphql';
import { deleteMedia, uploadMedia } from '@/lib/media';
import { getAuthToken } from '@/lib/session';
import { petSchema, type PetInput } from '@/lib/validations/pet';

const CREATE_PET = `
  mutation CreatePet($input: CreatePetInput!) {
    createPet(input: $input) {
      pet {
        id
      }
    }
  }
`;

export type PetState = {
  errors?: Partial<Record<keyof PetInput, string[]>>;
  message?: string;
};

/**
 * Creates a pet owned by the logged-in user and redirects to the dashboard.
 * Returns field errors or a message when it fails.
 *
 * @param _prevState The previous state of the pet form.
 * @param input The pet details from the form.
 * @returns The new state of the pet form, including any errors or messages.
 */
export async function createPet(
  _prevState: PetState,
  input: PetInput,
): Promise<PetState> {
  const parsed = petSchema.safeParse(input);

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }

  const token = await getAuthToken();

  if (!token) {
    redirect('/login');
  }

  const { name, species, breed, photo, ...petDetails } = parsed.data;

  let featuredImageId: number;

  try {
    featuredImageId = await uploadMedia(photo, token);
  } catch {
    return { message: 'Could not upload photo. Please try again.' };
  }

  try {
    await wpGraphQL(
      CREATE_PET,
      {
        input: {
          title: name,
          status: 'PUBLISH',
          allSpecies: { nodes: [{ slug: species }] },
          ...(breed && { breeds: { nodes: [{ slug: breed }] } }),
          featuredImageId,
          petDetails,
        },
      },
      { token },
    );
  } catch {
    // Remove the unused photo. Best effort: a failed cleanup shouldn't hide the real error.
    await deleteMedia(featuredImageId, token).catch(() => {});
    return { message: 'Could not add pet. Please try again.' };
  }

  // Outside try/catch: redirect() works by throwing.
  redirect('/dashboard');
}
