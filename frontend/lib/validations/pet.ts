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
  /** Show the contacts to people who scan the QR code while the pet is safe. */
  showContactsOnScan: z.boolean(),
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
/** A date string the browser can parse, not in the future. */
const pastDate = (requiredMessage: string) =>
  z
    .string()
    .min(1, requiredMessage)
    .refine((value) => !Number.isNaN(Date.parse(value)), 'Invalid date')
    // A minute of slack for clocks that are slightly off.
    .refine(
      (value) => Date.parse(value) <= Date.now() + 60_000,
      "Can't be in the future",
    );

export const missingSchema = z.object({
  missingSince: pastDate('When did they go missing?'),
  lastSeenLocation: z.string().trim().min(1, 'Where were they last seen?'),
  reward: z.string().trim(),
});

export type MissingInput = z.infer<typeof missingSchema>;

/**
 * Report a stray you found. It's saved as a pet with the Found status:
 * foundOn/foundAt use the same fields as a missing pet's since/last seen,
 * and the contact is the finder's.
 */
export const foundSchema = z.object({
  photo: photoSchema,
  /** Optional: strays rarely have a known name, unless it's on a tag. */
  name: z.string().trim(),
  species: z.string().min(1, 'Species is required'),
  breed: z.string(),
  foundOn: pastDate('When did you find them?'),
  foundAt: z.string().trim().min(1, 'Where did you find them?'),
  description: z
    .string()
    .trim()
    .min(1, 'Describe the pet so the owner can recognise them'),
  contact: z.string().trim().min(1, 'Your phone number is required'),
});

export type FoundInput = z.infer<typeof foundSchema>;
