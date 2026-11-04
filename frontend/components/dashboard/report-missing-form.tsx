'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { reportMissing, type MissingState } from '@/app/dashboard/pets/actions';
import { FormField } from '@/components/form/form-field';
import { Button } from '@/components/ui/button';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import { missingSchema, type MissingInput } from '@/lib/validations/pet';

/** The current local time as a datetime-local value, e.g. "2026-11-04T18:30". */
function nowForInput(): string {
  const now = new Date();
  // datetime-local wants local time, but toISOString() gives UTC.
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

type ReportMissingFormProps = {
  petId: number;
  /** Called after the pet is reported, e.g. to close the dialog. */
  onDone: () => void;
};

/** Asks when and where a pet was last seen, then reports it missing. */
export function ReportMissingForm({ petId, onDone }: ReportMissingFormProps) {
  const [state, setState] = useState<MissingState>({});
  const [pending, startTransition] = useTransition();

  const { control, handleSubmit } = useForm<MissingInput>({
    resolver: zodResolver(missingSchema),
    defaultValues: {
      missingSince: nowForInput(),
      lastSeenLocation: '',
      reward: '',
    },
  });

  const onSubmit = (values: MissingInput) => {
    startTransition(async () => {
      const result = await reportMissing(petId, {
        ...values,
        // Send UTC, so the server stores the time the owner meant.
        missingSince: new Date(values.missingSince).toISOString(),
      });

      if (result.errors || result.message) {
        setState(result);
      } else {
        onDone();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-4'>
      <FormField
        control={control}
        name='missingSince'
        label='Missing since'
        type='datetime-local'
        serverError={state.errors?.missingSince?.[0]}
      />

      <FormField
        control={control}
        name='lastSeenLocation'
        label='Last seen at'
        serverError={state.errors?.lastSeenLocation?.[0]}
      />

      <FormField
        control={control}
        name='reward'
        label='Reward (optional)'
        serverError={state.errors?.reward?.[0]}
      />

      {state.message && (
        <p className='text-sm text-destructive'>{state.message}</p>
      )}

      <DialogFooter>
        <DialogClose render={<Button type='button' variant='outline' />}>
          Cancel
        </DialogClose>
        <Button type='submit' variant='destructive' disabled={pending}>
          {pending ? 'Reporting…' : 'Report missing'}
        </Button>
      </DialogFooter>
    </form>
  );
}
