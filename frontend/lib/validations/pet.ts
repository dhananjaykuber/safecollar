import { z } from 'zod';

export const petSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  species: z.string().min(1, 'Species is required'),
  breed: z.string(),
  distinctiveMarks: z.string().trim(),
  medicalNotes: z.string().trim(),
  emergencyContact: z.string().trim().min(1, 'Emergency contact is required'),
  secondaryContact: z.string().trim(),
});

export type PetInput = z.infer<typeof petSchema>;
