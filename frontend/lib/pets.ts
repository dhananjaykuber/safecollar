import { cacheLife } from 'next/cache';
import { wpGraphQL } from '@/lib/graphql';
import type { Pet, Term } from './types';

const PETS_QUERY = `
  query Pets {
    pets(first: 100) {
      nodes {
        id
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
    }
  }
`;

export const getPets = async () => {
  'use cache';
  // Public list: cache it, but let new reports show up within minutes.
  cacheLife('minutes');

  const data = await wpGraphQL<{ pets: { nodes: Pet[] } }>(PETS_QUERY);

  // Pets without a status are safe at home, so they're not listed.
  return data.pets.nodes.filter((pet) => pet.petStatus);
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
