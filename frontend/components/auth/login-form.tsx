'use client';

import { startTransition, useActionState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginUser, type LoginState } from '@/app/(auth)/actions';
import { loginSchema, type LoginInput } from '@/lib/validations/auth';
import { FormField } from '@/components/form/form-field';
import { ResendVerificationButton } from '@/components/auth/resend-verification-button';
import { Button } from '@/components/ui/button';

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginUser, initialState);

  const { control, handleSubmit, getValues } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Runs only after client-side validation passes.
  const onSubmit = (values: LoginInput) => {
    startTransition(() => formAction(values));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-4'>
      <FormField
        control={control}
        name='email'
        label='Email'
        type='email'
        serverError={state.errors?.email?.[0]}
      />

      <FormField
        control={control}
        name='password'
        label='Password'
        type='password'
        serverError={state.errors?.password?.[0]}
      />

      <Link
        href='/forgot-password'
        className='-mt-2 self-end text-sm text-muted-foreground underline'
      >
        Forgot password?
      </Link>

      {state.message && (
        <p className='text-sm text-destructive'>{state.message}</p>
      )}

      <Button type='submit' disabled={pending}>
        {pending ? 'Logging in…' : 'Log in'}
      </Button>

      {/* Reads the email when clicked, in case it was edited since. */}
      {state.unverified && (
        <ResendVerificationButton email={() => getValues('email')} />
      )}
    </form>
  );
}
