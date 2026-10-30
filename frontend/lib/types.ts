export type Pet = {
  id: string;
  title: string;
  petStatus: string;
  breed: string;
  species: string;
  petDetails: {
    medicalNotes: string;
    distinctiveMarks: string;
    missingSince: string;
    lastSeenLocation: string;
    reward: string;
    emergencyContact: string;
    secondaryContact: string;
  };
};
