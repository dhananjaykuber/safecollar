'use client';

import { startTransition, useActionState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  updateProfile,
  type ProfileState,
} from '@/app/dashboard/profile/actions';
import { FormField } from '@/components/form/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { profileSchema, type ProfileInput } from '@/lib/validations/profile';

const initialState: ProfileState = {};

type ProfileFormProps = {
  email: string;
  firstName: string;
  lastName: string;
};

/** Edit the logged-in user's name. The email is shown but can't be changed. */
export function ProfileForm({ email, firstName, lastName }: ProfileFormProps) {
  const [state, formAction, pending] = useActionState(
    updateProfile,
    initialState,
  );

  const { control, handleSubmit } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName, lastName },
  });

  // Runs only after client-side validation passes.
  const onSubmit = (values: ProfileInput) => {
    startTransition(() => formAction(values));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-4'>
      <div className='flex flex-col gap-2'>
        <Label htmlFor='email'>Email</Label>
        <Input id='email' value={email} disabled readOnly />
        <p className='text-sm text-muted-foreground'>
          You log in with this email, so it can&apos;t be changed here.
        </p>
      </div>

      <div className='grid gap-4 sm:grid-cols-2'>
        <FormField
          control={control}
          name='firstName'
          label='First name'
          serverError={state.errors?.firstName?.[0]}
          required
        />
        <FormField
          control={control}
          name='lastName'
          label='Last name (optional)'
          serverError={state.errors?.lastName?.[0]}
        />
      </div>

      {state.message && (
        <p className='text-sm text-destructive'>{state.message}</p>
      )}
      {state.success && !pending && (
        <p className='text-sm text-primary-strong'>Your details were saved.</p>
      )}

      <Button type='submit' disabled={pending} className='self-start'>
        {pending ? 'Saving…' : 'Save details'}
      </Button>
    </form>
  );
}
