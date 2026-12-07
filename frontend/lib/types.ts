export type Term = {
  name: string;
  slug: string;
};

type TermNodes = {
  nodes: { name: string }[];
};

export type Pet = {
  id: string;
  databaseId: number;
  title: string;
  slug: string;
  petStatus: string | null;
  breed: string | null;
  species: string | null;
  breeds: TermNodes;
  allSpecies: TermNodes;
  featuredImage: {
    node: {
      sourceUrl: string;
      altText: string;
    };
  } | null;
  petDetails: {
    medicalNotes: string | null;
    distinctiveMarks: string | null;
    missingSince: string | null;
    lastSeenLocation: string | null;
    reward: string | null;
    emergencyContact: string | null;
    secondaryContact: string | null;
    showContactsOnScan: boolean | null;
  };
};

export type OwnPet = Pet & {
  qrToken: string | null;
};
