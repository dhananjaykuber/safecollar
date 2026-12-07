'use client';

import { startTransition, useActionState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createPet,
  updatePet,
  type PetState,
} from '@/app/dashboard/pets/actions';
import { editPetSchema, type EditPetInput } from '@/lib/validations/pet';
import type { Pet, Term } from '@/lib/types';
import { FormField } from '@/components/form/form-field';
import { ImageInput } from '@/components/form/image-input';
import { TermSelect } from '@/components/form/term-select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

const initialState: PetState = {};

type PetFormProps = {
  species: Term[];
  breeds: Term[];
  /** The pet to edit. Without it, the form adds a new pet. */
  pet?: Pet;
};

/** Form to add a pet, or to edit one when `pet` is given. */
export function PetForm({ species, breeds, pet }: PetFormProps) {
  const [state, formAction, pending] = useActionState(
    pet ? updatePet.bind(null, pet.databaseId) : createPet,
    initialState,
  );

  const hasPhoto = !!pet?.featuredImage;

  const { control, handleSubmit, setValue } = useForm<EditPetInput>({
    // Works for adding too: a new pet has no photo to keep, so one is required.
    resolver: zodResolver(editPetSchema),
    defaultValues: {
      name: pet?.title ?? '',
      species: pet?.species ?? '',
      breed: pet?.breed ?? '',
      photo: undefined,
      // Editing keeps the current photo until the owner removes it.
      keepPhoto: hasPhoto,
      distinctiveMarks: pet?.petDetails.distinctiveMarks ?? '',
      medicalNotes: pet?.petDetails.medicalNotes ?? '',
      emergencyContact: pet?.petDetails.emergencyContact ?? '',
      secondaryContact: pet?.petDetails.secondaryContact ?? '',
      // On unless the owner turned it off (null: never saved, so on).
      showContactsOnScan: pet?.petDetails.showContactsOnScan !== false,
    },
  });

  // Runs only after client-side validation passes.
  const onSubmit = (values: EditPetInput) => {
    startTransition(() => formAction(values));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-4'>
      <FormField
        control={control}
        name='photo'
        label='Photo'
        serverError={state.errors?.photo?.[0]}
        required
      >
        {(field) => (
          <ImageInput
            field={field}
            currentImage={pet?.featuredImage?.node.sourceUrl}
            onRemoveCurrent={() => setValue('keepPhoto', false)}
          />
        )}
      </FormField>

      <FormField
        control={control}
        name='name'
        label='Name'
        serverError={state.errors?.name?.[0]}
        required
      />

      <div className='grid gap-4 sm:grid-cols-2'>
        <FormField
          control={control}
          name='species'
          label='Species'
          serverError={state.errors?.species?.[0]}
          required
        >
          {(field) => (
            <TermSelect
              field={field}
              terms={species}
              placeholder='Select species'
            />
          )}
        </FormField>

        <FormField
          control={control}
          name='breed'
          label='Breed'
          serverError={state.errors?.breed?.[0]}
          required
        >
          {(field) => (
            <TermSelect
              field={field}
              terms={breeds}
              placeholder='Select breed'
            />
          )}
        </FormField>
      </div>

      <FormField
        control={control}
        name='distinctiveMarks'
        label='Distinctive marks'
        serverError={state.errors?.distinctiveMarks?.[0]}
        required
      >
        {(field) => (
          <Textarea {...field} placeholder='e.g. white patch on left ear' />
        )}
      </FormField>

      <FormField
        control={control}
        name='medicalNotes'
        label='Medical notes (optional)'
        serverError={state.errors?.medicalNotes?.[0]}
      >
        {(field) => (
          <Textarea
            {...field}
            placeholder='Allergies, medication, conditions…'
          />
        )}
      </FormField>

      <div className='grid gap-4 sm:grid-cols-2'>
        <FormField
          control={control}
          name='emergencyContact'
          label='Emergency contact'
          type='tel'
          serverError={state.errors?.emergencyContact?.[0]}
          required
        />

        <FormField
          control={control}
          name='secondaryContact'
          label='Secondary contact (optional)'
          type='tel'
          serverError={state.errors?.secondaryContact?.[0]}
        />
      </div>

      <Controller
        control={control}
        name='showContactsOnScan'
        render={({ field }) => (
          <Label className='cursor-pointer items-start gap-3 font-normal'>
            <Switch
              checked={field.value}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
            />
            <span className='flex flex-col gap-1'>
              <span className='font-medium'>
                Show my contacts when the tag is scanned
              </span>
              <span className='text-sm text-muted-foreground'>
                Anyone who scans the QR code on the collar can call you. When
                off, they only see your contacts while the pet is reported
                missing.
              </span>
            </span>
          </Label>
        )}
      />

      {state.message && (
        <p className='text-sm text-destructive'>{state.message}</p>
      )}

      <Button type='submit' disabled={pending} className='self-start'>
        {pet
          ? pending
            ? 'Saving…'
            : 'Save changes'
          : pending
            ? 'Adding pet…'
            : 'Add pet'}
      </Button>
    </form>
  );
}
