'use client';

import { startTransition, useActionState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerUser, type RegisterState } from '@/app/(auth)/actions';
import { registerSchema, type RegisterInput } from '@/lib/validations/auth';
import { FormField } from '@/components/form/form-field';
import { Button } from '@/components/ui/button';

const initialState: RegisterState = {};

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(
    registerUser,
    initialState,
  );

  const { control, handleSubmit } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '' },
  });

  // Runs only after client-side validation passes.
  const onSubmit = (values: RegisterInput) => {
    startTransition(() => formAction(values));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FormField
        control={control}
        name="email"
        label="Email"
        type="email"
        serverError={state.errors?.email?.[0]}
      />

      <FormField
        control={control}
        name="password"
        label="Password"
        type="password"
        serverError={state.errors?.password?.[0]}
      />

      {state.message && (
        <p className="text-sm text-destructive">{state.message}</p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  );
}
