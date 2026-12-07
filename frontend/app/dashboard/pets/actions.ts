'use server';

import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { PET_LISTS_CACHE_TAG, petCacheTag } from '@/lib/constants';
import type { PetStatusSlug } from '@/lib/pet-status';
import { wpGraphQL } from '@/lib/graphql';
import { deleteMedia, uploadMedia } from '@/lib/media';
import { getAuthToken } from '@/lib/session';
import { getPetTerms } from '@/lib/pets';
import {
  editPetSchema,
  foundSchema,
  missingSchema,
  petSchema,
  type EditPetInput,
  type FoundInput,
  type MissingInput,
} from '@/lib/validations/pet';

const CREATE_PET = `
  mutation CreatePet($input: CreatePetInput!) {
    createPet(input: $input) {
      pet {
        id
      }
    }
  }
`;

const UPDATE_PET = `
  mutation UpdatePet($input: UpdatePetInput!) {
    updatePet(input: $input) {
      pet {
        id
      }
    }
  }
`;

export type PetState = {
  errors?: Partial<Record<keyof EditPetInput, string[]>>;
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
  input: EditPetInput,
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

  // Show the new pet on Lost & Found straight away.
  updateTag(PET_LISTS_CACHE_TAG);

  // Outside try/catch: redirect() works by throwing.
  redirect('/dashboard');
}

/**
 * Updates a pet owned by the logged-in user and redirects to the dashboard.
 * A new photo replaces the old one (WordPress deletes the old file);
 * without one, the current photo is kept.
 *
 * @param id The pet's database ID.
 * @param _prevState The previous state of the pet form.
 * @param input The pet details from the form.
 * @returns The new state of the pet form, including any errors or messages.
 */
export async function updatePet(
  id: number,
  _prevState: PetState,
  input: EditPetInput,
): Promise<PetState> {
  const parsed = editPetSchema.safeParse(input);

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }

  const token = await getAuthToken();

  if (!token) {
    redirect('/login');
  }

  const {
    name,
    species,
    breed,
    photo,
    distinctiveMarks,
    medicalNotes,
    emergencyContact,
    secondaryContact,
    showContactsOnScan,
  } = parsed.data;
  // Only the ACF fields; keepPhoto is a form flag, not pet data.
  const petDetails = {
    distinctiveMarks,
    medicalNotes,
    emergencyContact,
    secondaryContact,
    showContactsOnScan,
  };

  let featuredImageId: number | undefined;

  if (photo) {
    try {
      featuredImageId = await uploadMedia(photo, token);
    } catch {
      return { message: 'Could not upload photo. Please try again.' };
    }
  }

  try {
    await wpGraphQL(
      UPDATE_PET,
      {
        input: {
          id: String(id),
          title: name,
          // append: false replaces the term; an empty list removes the breed.
          allSpecies: { append: false, nodes: [{ slug: species }] },
          breeds: { append: false, nodes: breed ? [{ slug: breed }] : [] },
          featuredImageId,
          petDetails,
        },
      },
      { token },
    );
  } catch {
    if (featuredImageId) {
      await deleteMedia(featuredImageId, token).catch(() => {});
    }
    return { message: 'Could not save changes. Please try again.' };
  }

  updateTag(petCacheTag(id));
  updateTag(PET_LISTS_CACHE_TAG);

  redirect('/dashboard');
}

export type MissingState = {
  errors?: Partial<Record<keyof MissingInput, string[]>>;
  message?: string;
};

/**
 * Marks a pet as missing with when and where it was last seen.
 *
 * @param id The pet's database ID.
 * @param input Missing since (ISO date), last seen location and reward.
 * @returns Field errors or a message on failure; empty on success.
 */
export async function reportMissing(
  id: number,
  input: MissingInput,
): Promise<MissingState> {
  const parsed = missingSchema.safeParse(input);

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }

  return setStatus(id, 'missing', parsed.data);
}

/**
 * Marks a pet as safe at home and clears its missing details.
 *
 * @param id The pet's database ID.
 * @returns A message on failure; empty on success.
 */
export async function markSafe(id: number): Promise<MissingState> {
  return setStatus(id, 'safe', {
    missingSince: '',
    lastSeenLocation: '',
    reward: '',
  });
}

/**
 * Sets a pet's status and missing details, then refreshes the pet pages.
 */
async function setStatus(
  id: number,
  status: PetStatusSlug,
  details: MissingInput,
): Promise<MissingState> {
  const token = await getAuthToken();

  if (!token) {
    redirect('/login');
  }

  try {
    await wpGraphQL(
      UPDATE_PET,
      {
        input: {
          id: String(id),
          petStatuses: { append: false, nodes: [{ slug: status }] },
          petDetails: details,
        },
      },
      { token },
    );
  } catch {
    return { message: 'Could not update the pet. Please try again.' };
  }

  // Refreshes the pet page and Lost & Found, and re-renders the dashboard.
  updateTag(petCacheTag(id));
  updateTag(PET_LISTS_CACHE_TAG);

  return {};
}

const DELETE_PET = `
  mutation DeletePet($input: DeletePetInput!) {
    deletePet(input: $input) {
      deletedId
    }
  }
`;

/**
 * Permanently deletes a pet owned by the logged-in user, with its photo.
 * WordPress refuses to delete other users' pets.
 *
 * @param id The pet's database ID.
 * @returns A message on failure; empty on success.
 */
export async function deletePet(id: number): Promise<{ message?: string }> {
  const token = await getAuthToken();

  if (!token) {
    redirect('/login');
  }

  try {
    await wpGraphQL(
      DELETE_PET,
      { input: { id: String(id), forceDelete: true } },
      { token },
    );
  } catch {
    return { message: 'Could not delete the pet. Please try again.' };
  }

  // Removes it from Lost & Found and the pet page, and re-renders the dashboard.
  updateTag(petCacheTag(id));
  updateTag(PET_LISTS_CACHE_TAG);

  return {};
}

export type FoundState = {
  errors?: Partial<Record<keyof FoundInput, string[]>>;
  message?: string;
};

/**
 * Reports a stray the logged-in user found. It's saved as a pet with the
 * Found status, owned by the finder, with the finder's phone as the contact.
 *
 * @param _prevState The previous state of the form.
 * @param input The stray's details; foundOn is an ISO date.
 * @returns Field errors or a message on failure; redirects on success.
 */
export async function reportFound(
  _prevState: FoundState,
  input: FoundInput,
): Promise<FoundState> {
  const parsed = foundSchema.safeParse(input);

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }

  const token = await getAuthToken();

  if (!token) {
    redirect('/login');
  }

  const {
    photo,
    name,
    species,
    breed,
    foundOn,
    foundAt,
    description,
    contact,
  } = parsed.data;

  // Strays rarely have a known name, so describe them instead.
  const speciesName =
    (await getPetTerms()).species.find((term) => term.slug === species)?.name ??
    'pet';
  const title = name || `Found ${speciesName.toLowerCase()} near ${foundAt}`;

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
          title,
          status: 'PUBLISH',
          petStatuses: { append: false, nodes: [{ slug: 'found' }] },
          allSpecies: { nodes: [{ slug: species }] },
          ...(breed && { breeds: { nodes: [{ slug: breed }] } }),
          featuredImageId,
          // Found strays reuse the missing fields for when and where.
          petDetails: {
            missingSince: foundOn,
            lastSeenLocation: foundAt,
            distinctiveMarks: description,
            emergencyContact: contact,
          },
        },
      },
      { token },
    );
  } catch {
    await deleteMedia(featuredImageId, token).catch(() => {});
    return { message: 'Could not report the pet. Please try again.' };
  }

  // Show it on Lost & Found straight away.
  updateTag(PET_LISTS_CACHE_TAG);

  redirect('/dashboard');
}
