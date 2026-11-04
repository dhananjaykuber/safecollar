'use client';

import { startTransition, useActionState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  changePassword,
  type ChangePasswordState,
} from '@/app/dashboard/profile/actions';
import { FormField } from '@/components/form/form-field';
import { Button } from '@/components/ui/button';
import {
  changePasswordSchema,
  type ChangePasswordInput,
} from '@/lib/validations/profile';

const initialState: ChangePasswordState = {};

const EMPTY: ChangePasswordInput = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

/** Change the password; other devices are logged out, this one stays in. */
export function ChangePasswordForm() {
  const { control, handleSubmit, reset } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: EMPTY,
  });

  const [state, formAction, pending] = useActionState(
    async (prev: ChangePasswordState, values: ChangePasswordInput) => {
      const result = await changePassword(prev, values);

      // Don't leave passwords sitting in the form after a change.
      if (result.success) {
        reset(EMPTY);
      }
      return result;
    },
    initialState,
  );

  // Runs only after client-side validation passes.
  const onSubmit = (values: ChangePasswordInput) => {
    startTransition(() => formAction(values));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-4'>
      <FormField
        control={control}
        name='currentPassword'
        label='Current password'
        type='password'
        serverError={state.errors?.currentPassword?.[0]}
        required
      />
      <FormField
        control={control}
        name='newPassword'
        label='New password'
        type='password'
        serverError={state.errors?.newPassword?.[0]}
        required
      />
      <FormField
        control={control}
        name='confirmPassword'
        label='Confirm new password'
        type='password'
        serverError={state.errors?.confirmPassword?.[0]}
        required
      />

      {state.message && (
        <p className='text-sm text-destructive'>{state.message}</p>
      )}
      {state.success && !pending && (
        <p className='text-sm text-primary-strong'>
          Password changed. You&apos;ve been logged out on your other devices.
        </p>
      )}

      <Button type='submit' disabled={pending} className='self-start'>
        {pending ? 'Updating…' : 'Update password'}
      </Button>
    </form>
  );
}
