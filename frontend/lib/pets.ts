import { cacheLife, cacheTag } from 'next/cache';
import {
  PET_LISTS_CACHE_TAG,
  PET_TERMS_CACHE_TAG,
  PETS_PER_PAGE,
  TERMS_PER_REQUEST,
  petCacheTag,
} from '@/lib/constants';
import { wpGraphQL } from '@/lib/graphql';
import type { OwnPet, Pet, Term } from './types';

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
      showContactsOnScan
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
  /** Search text; WordPress matches it against pet names. */
  search?: string;
  /** Page number, starting at 1. */
  page?: number;
};

type PetsResponse<T = Pet> = {
  pets: { pageInfo: { total: number | null }; nodes: T[] };
};

/**
 * One page of pets matching the filters, plus the total match count.
 * Filtering and paging happen in WordPress (see PetQueries.php).
 */
export const getPets = async (query: PetQuery = {}) => {
  'use cache';
  cacheLife('petList');
  cacheTag(PET_LISTS_CACHE_TAG);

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

// Asks for one pet per list; only the totals are used.
const PET_COUNTS_QUERY = `
  query PetCounts {
    missing: pets(first: 1, where: { petStatus: "missing" }) {
      pageInfo {
        total
      }
    }
    found: pets(first: 1, where: { petStatus: "found" }) {
      pageInfo {
        total
      }
    }
    all: pets(first: 1) {
      pageInfo {
        total
      }
    }
  }
`;

type CountKey = 'missing' | 'found' | 'all';

/**
 * How many pets are missing, found and registered in total.
 */
export const getPetCounts = async () => {
  'use cache';
  cacheLife('petList');
  cacheTag(PET_LISTS_CACHE_TAG);

  const data =
    await wpGraphQL<Record<CountKey, { pageInfo: { total: number | null } }>>(
      PET_COUNTS_QUERY,
    );

  return {
    missing: data.missing.pageInfo.total ?? 0,
    found: data.found.pageInfo.total ?? 0,
    all: data.all.pageInfo.total ?? 0,
  };
};

// Like PETS_QUERY, plus the QR token, which only the owner can read.
const OWN_PETS_QUERY = `
  ${PET_FIELDS}
  query OwnPets($first: Int!, $where: RootQueryToPetConnectionWhereArgs) {
    pets(first: $first, where: $where) {
      pageInfo {
        total
      }
      nodes {
        ...PetFields
        qrToken
      }
    }
  }
`;

/**
 * One page of the user's own pets, all statuses, plus their total count.
 * Not cached: the dashboard is private and should show new pets straight away.
 *
 * @param token The user's auth token.
 * @param userId The user's database ID.
 * @param page Page number, starting at 1.
 */
export const getOwnPets = async (token: string, userId: number, page = 1) => {
  const data = await wpGraphQL<PetsResponse<OwnPet>>(
    OWN_PETS_QUERY,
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
  cacheLife('pet');

  const data = await wpGraphQL<{ pet: Pet | null }>(PET_QUERY, { slug });

  // Tagged with its ID once known. A slug with no pet is tagged with the
  // lists, so it's cleared when a pet is added.
  cacheTag(data.pet ? petCacheTag(data.pet.databaseId) : PET_LISTS_CACHE_TAG);

  return data.pet;
};

const PET_BY_QR_TOKEN_QUERY = `
  ${PET_FIELDS}
  query PetByQrToken($token: String!) {
    petByQrToken(token: $token) {
      ...PetFields
    }
  }
`;

/**
 * The pet a QR code belongs to, or null when the token matches no pet.
 * See PetQrToken.php in the plugin.
 *
 * @param token The secret token from the QR code.
 */
export const getPetByQrToken = async (token: string) => {
  'use cache';
  cacheLife('pet');

  const data = await wpGraphQL<{ petByQrToken: Pet | null }>(
    PET_BY_QR_TOKEN_QUERY,
    { token },
  );
  const pet = data.petByQrToken;

  // Same tags as getPetBySlug.
  cacheTag(pet ? petCacheTag(pet.databaseId) : PET_LISTS_CACHE_TAG);

  return pet;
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

type TermField = 'allSpecies' | 'breeds';

/** GraphQL query for one page of a taxonomy's terms. */
const termsQuery = (field: TermField) => `
  query Terms($first: Int!, $after: String) {
    ${field}(first: $first, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        name
        slug
      }
    }
  }
`;

type TermsPage = {
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
  nodes: Term[];
};

/**
 * All terms of a taxonomy, fetched page by page until there are no more.
 *
 * @param field The GraphQL field for the taxonomy.
 */
async function getAllTerms(field: TermField): Promise<Term[]> {
  const query = termsQuery(field);
  const terms: Term[] = [];
  let after: string | null = null;

  do {
    const data: Record<TermField, TermsPage> = await wpGraphQL(query, {
      first: TERMS_PER_REQUEST,
      after,
    });
    const page = data[field];

    terms.push(...page.nodes);
    after = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (after);

  return terms;
}

export const getPetTerms = async () => {
  'use cache';
  // WordPress clears this when species or breeds change (see app/api/revalidate).
  cacheLife('petTerms');
  cacheTag(PET_TERMS_CACHE_TAG);

  const [species, breeds] = await Promise.all([
    getAllTerms('allSpecies'),
    getAllTerms('breeds'),
  ]);

  return { species, breeds };
};
