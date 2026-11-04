'use client';

import { startTransition, useActionState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  requestPasswordReset,
  type ForgotPasswordState,
} from '@/app/(auth)/actions';
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from '@/lib/validations/auth';
import { FormField } from '@/components/form/form-field';
import { Button } from '@/components/ui/button';

const initialState: ForgotPasswordState = {};

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    initialState,
  );

  const { control, handleSubmit } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  // Runs only after client-side validation passes.
  const onSubmit = (values: ForgotPasswordInput) => {
    startTransition(() => formAction(values));
  };

  if (state.sent) {
    return (
      <p className='text-sm text-muted-foreground'>
        If an account exists for that email, we&apos;ve sent a link to reset
        your password. Check your inbox.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-4'>
      <FormField
        control={control}
        name='email'
        label='Email'
        type='email'
        serverError={state.errors?.email?.[0]}
      />

      {state.message && (
        <p className='text-sm text-destructive'>{state.message}</p>
      )}

      <Button type='submit' disabled={pending}>
        {pending ? 'Sending…' : 'Send reset link'}
      </Button>
    </form>
  );
}
