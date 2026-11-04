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
  breed: z.string().min(1, 'Breed is required'),
  photo: photoSchema,
  distinctiveMarks: z
    .string()
    .trim()
    .min(1, 'Distinctive marks help people recognise your pet'),
  medicalNotes: z.string().trim(),
  emergencyContact: z.string().trim().min(1, 'Emergency contact is required'),
  secondaryContact: z.string().trim(),
});

export type PetInput = z.infer<typeof petSchema>;

/**
 * Editing: a new photo is optional while the current one is kept.
 * keepPhoto is true when the pet has a photo and the owner hasn't removed it.
 */
export const editPetSchema = petSchema
  .extend({
    photo: photoSchema.optional(),
    keepPhoto: z.boolean(),
  })
  .refine((data) => data.photo || data.keepPhoto, {
    message: 'Photo is required',
    path: ['photo'],
  });

export type EditPetInput = z.infer<typeof editPetSchema>;

/** Report a pet missing. missingSince is any date string the browser can parse. */
export const missingSchema = z.object({
  missingSince: z
    .string()
    .min(1, 'When did they go missing?')
    .refine((value) => !Number.isNaN(Date.parse(value)), 'Invalid date')
    // A minute of slack for clocks that are slightly off.
    .refine(
      (value) => Date.parse(value) <= Date.now() + 60_000,
      "Can't be in the future",
    ),
  lastSeenLocation: z.string().trim().min(1, 'Where were they last seen?'),
  reward: z.string().trim(),
});

export type MissingInput = z.infer<typeof missingSchema>;
