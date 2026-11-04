import { cacheLife, cacheTag } from 'next/cache';
import { PETS_CACHE_TAG, PETS_PER_PAGE } from '@/lib/constants';
import { wpGraphQL } from '@/lib/graphql';
import type { Pet, Term } from './types';

// Fields shared by the list and single pet queries.
const PET_FIELDS = `
  fragment PetFields on Pet {
    id
    databaseId
    title
    slug
    petStatus
    breed
    species
    breeds {
      nodes {
        name
      }
    }
    allSpecies {
      nodes {
        name
      }
    }
    featuredImage {
      node {
        sourceUrl
        altText
      }
    }
    petDetails {
      medicalNotes
      distinctiveMarks
      missingSince
      lastSeenLocation
      reward
      emergencyContact
      secondaryContact
    }
  }
`;

const PETS_QUERY = `
  ${PET_FIELDS}
  query Pets($first: Int!, $where: RootQueryToPetConnectionWhereArgs) {
    pets(first: $first, where: $where) {
      pageInfo {
        total
      }
      nodes {
        ...PetFields
      }
    }
  }
`;

export type PetQuery = {
  petStatus?: string;
  species?: string;
  breed?: string;
  /** Page number, starting at 1. */
  page?: number;
};

type PetsResponse = {
  pets: { pageInfo: { total: number | null }; nodes: Pet[] };
};

/**
 * One page of pets matching the filters, plus the total match count.
 * Filtering and paging happen in WordPress (see PetQueries.php).
 */
export const getPets = async (query: PetQuery = {}) => {
  'use cache';
  // Public list: cache it, but let new reports show up within minutes.
  cacheLife('minutes');
  cacheTag(PETS_CACHE_TAG);

  const { page = 1, ...filters } = query;

  const data = await wpGraphQL<PetsResponse>(PETS_QUERY, {
    first: PETS_PER_PAGE,
    // Empty filters are left out, so they don't filter by "".
    where: {
      ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)),
      page,
    },
  });

  return { pets: data.pets.nodes, total: data.pets.pageInfo.total ?? 0 };
};

/**
 * One page of the user's own pets, all statuses, plus their total count.
 * Not cached: the dashboard is private and should show new pets straight away.
 *
 * @param token The user's auth token.
 * @param userId The user's database ID.
 * @param page Page number, starting at 1.
 */
export const getOwnPets = async (token: string, userId: number, page = 1) => {
  const data = await wpGraphQL<PetsResponse>(
    PETS_QUERY,
    { first: PETS_PER_PAGE, where: { author: userId, page } },
    { token },
  );

  return { pets: data.pets.nodes, total: data.pets.pageInfo.total ?? 0 };
};

const PET_QUERY = `
  ${PET_FIELDS}
  query Pet($slug: ID!) {
    pet(id: $slug, idType: SLUG) {
      ...PetFields
    }
  }
`;

/**
 * A single pet by slug, or null when there's none.
 */
export const getPetBySlug = async (slug: string) => {
  'use cache';
  cacheLife('minutes');
  cacheTag(PETS_CACHE_TAG);

  const data = await wpGraphQL<{ pet: Pet | null }>(PET_QUERY, { slug });

  return data.pet;
};

const OWN_PET_QUERY = `
  ${PET_FIELDS}
  query OwnPet($id: ID!) {
    pet(id: $id, idType: DATABASE_ID) {
      ...PetFields
      author {
        node {
          databaseId
        }
      }
    }
  }
`;

type OwnPetResponse = {
  pet: (Pet & { author: { node: { databaseId: number } } | null }) | null;
};

/**
 * A pet owned by the user, for editing. Null when it doesn't exist or
 * belongs to someone else. Not cached, so the form shows the latest values.
 *
 * @param token The user's auth token.
 * @param userId The user's database ID.
 * @param id The pet's database ID.
 */
export const getOwnPet = async (token: string, userId: number, id: number) => {
  const data = await wpGraphQL<OwnPetResponse>(
    OWN_PET_QUERY,
    { id },
    { token },
  );

  if (data.pet?.author?.node.databaseId !== userId) {
    return null;
  }

  return data.pet;
};

const PET_TERMS_QUERY = `
  query PetTerms {
    allSpecies(first: 100) {
      nodes {
        name
        slug
      }
    }
    breeds(first: 100) {
      nodes {
        name
        slug
      }
    }
  }
`;

type PetTermsResponse = {
  allSpecies: { nodes: Term[] };
  breeds: { nodes: Term[] };
};

export const getPetTerms = async () => {
  'use cache';
  // Terms are added in WP admin and rarely change.
  cacheLife('hours');

  const data = await wpGraphQL<PetTermsResponse>(PET_TERMS_QUERY);

  return { species: data.allSpecies.nodes, breeds: data.breeds.nodes };
};
