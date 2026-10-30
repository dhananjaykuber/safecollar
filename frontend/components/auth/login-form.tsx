'use client';

import { startTransition, useActionState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginUser, type LoginState } from '@/app/(auth)/actions';
import { loginSchema, type LoginInput } from '@/lib/validations/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginUser, initialState);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Runs only after client-side validation passes.
  const onSubmit = (values: LoginInput) => {
    startTransition(() => formAction(values));
  };

  const emailError = errors.email?.message ?? state.errors?.email?.[0];
  const passwordError =
    errors.password?.message ?? state.errors?.password?.[0];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-4'>
      <div className='flex flex-col gap-2'>
        <Label htmlFor='email'>Email</Label>
        <Input id='email' type='email' {...register('email')} />
        {emailError && <p className='text-sm text-destructive'>{emailError}</p>}
      </div>

      <div className='flex flex-col gap-2'>
        <Label htmlFor='password'>Password</Label>
        <Input id='password' type='password' {...register('password')} />
        {passwordError && (
          <p className='text-sm text-destructive'>{passwordError}</p>
        )}
      </div>

      {state.message && (
        <p className='text-sm text-destructive'>{state.message}</p>
      )}

      <Button type='submit' disabled={pending}>
        {pending ? 'Logging in…' : 'Log in'}
      </Button>
    </form>
  );
}
