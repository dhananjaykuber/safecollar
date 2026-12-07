'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { verifyEmail, type VerifyEmailState } from '@/app/(auth)/actions';
import { Button, buttonVariants } from '@/components/ui/button';

type VerifyEmailFormProps = {
  userId: number;
  token: string;
};

/**
 * Confirms the email when the user clicks, not when the page opens: email
 * security scanners open links on their own and would confirm accounts that
 * no person ever looked at.
 */
export function VerifyEmailForm({ userId, token }: VerifyEmailFormProps) {
  const [state, setState] = useState<VerifyEmailState>({});
  const [pending, startTransition] = useTransition();

  const confirm = () => {
    startTransition(async () => {
      setState(await verifyEmail(userId, token));
    });
  };

  if (state.done) {
    return (
      <div className='flex flex-col gap-4'>
        <p className='text-sm text-muted-foreground'>
          Your email is confirmed. You can log in now.
        </p>
        <Link href='/login' className={buttonVariants()}>
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div className='flex flex-col gap-4'>
      {state.message && (
        <p className='text-sm text-destructive'>
          {state.message}{' '}
          <Link href='/login' className='underline'>
            Log in to get a new link
          </Link>
        </p>
      )}
      <Button onClick={confirm} disabled={pending}>
        {pending ? 'Confirming…' : 'Confirm my email'}
      </Button>
    </div>
  );
}
