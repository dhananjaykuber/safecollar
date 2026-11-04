'use client';

import { startTransition, useActionState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resetPassword, type ResetPasswordState } from '@/app/(auth)/actions';
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from '@/lib/validations/auth';
import { FormField } from '@/components/form/form-field';
import { Button, buttonVariants } from '@/components/ui/button';

const initialState: ResetPasswordState = {};

type ResetPasswordFormProps = {
  /** Reset key from the emailed link. */
  resetKey: string;
  /** User login from the emailed link. */
  login: string;
};

export function ResetPasswordForm({ resetKey, login }: ResetPasswordFormProps) {
  const [state, formAction, pending] = useActionState(
    resetPassword.bind(null, resetKey, login),
    initialState,
  );

  const { control, handleSubmit } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  // Runs only after client-side validation passes.
  const onSubmit = (values: ResetPasswordInput) => {
    startTransition(() => formAction(values));
  };

  if (state.done) {
    return (
      <div className='flex flex-col gap-4'>
        <p className='text-sm text-muted-foreground'>
          Your password has been updated. You can log in with it now.
        </p>
        <Link href='/login' className={buttonVariants()}>
          Log in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-4'>
      <FormField
        control={control}
        name='password'
        label='New password'
        type='password'
        serverError={state.errors?.password?.[0]}
      />

      <FormField
        control={control}
        name='confirmPassword'
        label='Confirm new password'
        type='password'
        serverError={state.errors?.confirmPassword?.[0]}
      />

      {state.message && (
        <p className='text-sm text-destructive'>
          {state.message}{' '}
          <Link href='/forgot-password' className='underline'>
            Get a new link
          </Link>
        </p>
      )}

      <Button type='submit' disabled={pending}>
        {pending ? 'Saving…' : 'Reset password'}
      </Button>
    </form>
  );
}
