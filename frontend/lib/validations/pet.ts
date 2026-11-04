import { z } from 'zod';

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const PHOTO_MAX_SIZE = 1024 * 1024;

const photoSchema = z
  .instanceof(File, { message: 'Photo is required' })
  .refine(
    (file) => PHOTO_TYPES.includes(file.type),
    'Photo must be a JPEG, PNG or WebP image',
  )
  .refine(
    (file) => file.size <= PHOTO_MAX_SIZE,
    'Photo must be 1 MB or smaller',
  );

export const petSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  species: z.string().min(1, 'Species is required'),
  breed: z.string(),
  photo: photoSchema,
  distinctiveMarks: z.string().trim(),
  medicalNotes: z.string().trim(),
  emergencyContact: z.string().trim().min(1, 'Emergency contact is required'),
  secondaryContact: z.string().trim(),
});

export type PetInput = z.infer<typeof petSchema>;

/** Editing: the photo is optional; leaving it empty keeps the current one. */
export const editPetSchema = petSchema.extend({
  photo: photoSchema.optional(),
});

export type EditPetInput = z.infer<typeof editPetSchema>;
