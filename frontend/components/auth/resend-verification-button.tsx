'use client';

import { useState, useTransition } from 'react';
import {
  resendVerification,
  type ResendVerificationState,
} from '@/app/(auth)/actions';
import { Button } from '@/components/ui/button';

/** Sends a new confirmation link to an email, e.g. when the first expired. */
export function ResendVerificationButton({
  email,
}: {
  /** The email, or a function that reads it when clicked (e.g. from a form). */
  email: string | (() => string);
}) {
  const [state, setState] = useState<ResendVerificationState>({});
  const [pending, startTransition] = useTransition();

  const resend = () => {
    startTransition(async () => {
      setState(
        await resendVerification(typeof email === 'function' ? email() : email),
      );
    });
  };

  if (state.sent) {
    return (
      <p className='text-sm text-muted-foreground'>
        If that account still needs confirming, we&apos;ve sent a new link.
      </p>
    );
  }

  return (
    <div className='flex flex-col gap-2'>
      <Button
        type='button'
        variant='outline'
        onClick={resend}
        disabled={pending}
      >
        {pending ? 'Sending…' : 'Resend confirmation email'}
      </Button>
      {state.message && (
        <p className='text-sm text-destructive'>{state.message}</p>
      )}
    </div>
  );
}
