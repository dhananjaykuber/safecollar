'use client';

import { startTransition, useActionState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { reportFound, type FoundState } from '@/app/dashboard/pets/actions';
import { FormField } from '@/components/form/form-field';
import { ImageInput } from '@/components/form/image-input';
import { TermSelect } from '@/components/form/term-select';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { nowForInput } from '@/lib/helpers';
import type { Term } from '@/lib/types';
import { foundSchema, type FoundInput } from '@/lib/validations/pet';

const initialState: FoundState = {};

type ReportFoundFormProps = {
  species: Term[];
  breeds: Term[];
};

/** Form to report a stray you found, so its owner can find it. */
export function ReportFoundForm({ species, breeds }: ReportFoundFormProps) {
  const [state, formAction, pending] = useActionState(
    reportFound,
    initialState,
  );

  const { control, handleSubmit } = useForm<FoundInput>({
    resolver: zodResolver(foundSchema),
    defaultValues: {
      photo: undefined,
      name: '',
      species: '',
      breed: '',
      foundOn: nowForInput(),
      foundAt: '',
      description: '',
      contact: '',
    },
  });

  // Runs only after client-side validation passes.
  const onSubmit = (values: FoundInput) => {
    startTransition(() =>
      formAction({
        ...values,
        // Send UTC, so the server stores the time the finder meant.
        foundOn: new Date(values.foundOn).toISOString(),
      }),
    );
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
        {(field) => <ImageInput field={field} />}
      </FormField>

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
          label='Breed (if you know it)'
          serverError={state.errors?.breed?.[0]}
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
        name='name'
        label='Name (optional, e.g. from a tag)'
        serverError={state.errors?.name?.[0]}
      />

      <div className='grid gap-4 sm:grid-cols-2'>
        <FormField
          control={control}
          name='foundAt'
          label='Found at'
          serverError={state.errors?.foundAt?.[0]}
          required
        />
        <FormField
          control={control}
          name='foundOn'
          label='Found on'
          type='datetime-local'
          serverError={state.errors?.foundOn?.[0]}
          required
        />
      </div>

      <FormField
        control={control}
        name='description'
        label='Description'
        serverError={state.errors?.description?.[0]}
        required
      >
        {(field) => (
          <Textarea
            {...field}
            placeholder='Colour, collar, marks, how they behave…'
          />
        )}
      </FormField>

      <FormField
        control={control}
        name='contact'
        label='Your phone number'
        type='tel'
        serverError={state.errors?.contact?.[0]}
        required
      />

      {state.message && (
        <p className='text-sm text-destructive'>{state.message}</p>
      )}

      <Button type='submit' disabled={pending} className='self-start'>
        {pending ? 'Reporting…' : 'Report found pet'}
      </Button>
    </form>
  );
}
