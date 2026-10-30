import { wpGraphQL } from '@/lib/graphql';
import type { Pet } from './types';

const PETS_QUERY = `
  query Pets {
    pets {
      nodes {
        id
        title
        petStatus
        breed
        species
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
  const data = await wpGraphQL<{ pets: { nodes: Pet[] } }>(PETS_QUERY);

  return data.pets.nodes;
};
