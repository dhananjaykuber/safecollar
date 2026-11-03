'use client';

import { startTransition, useActionState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createPet, type PetState } from '@/app/dashboard/pets/actions';
import { petSchema, type PetInput } from '@/lib/validations/pet';
import type { Term } from '@/lib/types';
import { FormField } from '@/components/form/form-field';
import { ImageInput } from '@/components/form/image-input';
import { TermSelect } from '@/components/form/term-select';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

const initialState: PetState = {};

type AddPetFormProps = {
  species: Term[];
  breeds: Term[];
};

export function AddPetForm({ species, breeds }: AddPetFormProps) {
  const [state, formAction, pending] = useActionState(createPet, initialState);

  const { control, handleSubmit } = useForm<PetInput>({
    resolver: zodResolver(petSchema),
    defaultValues: {
      name: '',
      species: '',
      breed: '',
      photo: undefined,
      distinctiveMarks: '',
      medicalNotes: '',
      emergencyContact: '',
      secondaryContact: '',
    },
  });

  // Runs only after client-side validation passes.
  const onSubmit = (values: PetInput) => {
    startTransition(() => formAction(values));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-4'>
      <FormField
        control={control}
        name='name'
        label='Name'
        serverError={state.errors?.name?.[0]}
      />

      <div className='grid gap-4 sm:grid-cols-2'>
        <FormField
          control={control}
          name='species'
          label='Species'
          serverError={state.errors?.species?.[0]}
        >
          {(field) => <TermSelect field={field} terms={species} placeholder='Select species' />}
        </FormField>

        <FormField
          control={control}
          name='breed'
          label='Breed (optional)'
          serverError={state.errors?.breed?.[0]}
        >
          {(field) => <TermSelect field={field} terms={breeds} placeholder='Select breed' />}
        </FormField>
      </div>

      <FormField
        control={control}
        name='photo'
        label='Photo'
        serverError={state.errors?.photo?.[0]}
      >
        {(field) => <ImageInput field={field} />}
      </FormField>

      <FormField
        control={control}
        name='distinctiveMarks'
        label='Distinctive marks'
        serverError={state.errors?.distinctiveMarks?.[0]}
      >
        {(field) => <Textarea {...field} placeholder='e.g. white patch on left ear' />}
      </FormField>

      <FormField
        control={control}
        name='medicalNotes'
        label='Medical notes'
        serverError={state.errors?.medicalNotes?.[0]}
      >
        {(field) => <Textarea {...field} placeholder='Allergies, medication, conditions…' />}
      </FormField>

      <div className='grid gap-4 sm:grid-cols-2'>
        <FormField
          control={control}
          name='emergencyContact'
          label='Emergency contact'
          type='tel'
          serverError={state.errors?.emergencyContact?.[0]}
        />

        <FormField
          control={control}
          name='secondaryContact'
          label='Secondary contact (optional)'
          type='tel'
          serverError={state.errors?.secondaryContact?.[0]}
        />
      </div>

      {state.message && (
        <p className='text-sm text-destructive'>{state.message}</p>
      )}

      <Button type='submit' disabled={pending} className='self-start'>
        {pending ? 'Adding pet…' : 'Add pet'}
      </Button>
    </form>
  );
}
