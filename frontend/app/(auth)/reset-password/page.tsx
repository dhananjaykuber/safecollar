import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { ResetPasswordForm } from '@/components/auth/reset-password-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata: Metadata = {
  title: 'Reset password | SafeCollar',
};

export default function ResetPasswordPage({
  searchParams,
}: PageProps<'/reset-password'>) {
  return (
    <main className='flex flex-1 items-center justify-center p-6'>
      <Card className='w-full max-w-sm'>
        <CardHeader>
          <CardTitle>Choose a new password</CardTitle>
        </CardHeader>
        <CardContent>
          {/* The key and login come from the URL, so they're read below Suspense. */}
          <Suspense fallback={<Skeleton className='h-40 w-full' />}>
            <ResetPassword searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}

async function ResetPassword({
  searchParams,
}: {
  searchParams: PageProps<'/reset-password'>['searchParams'];
}) {
  const { key, login } = await searchParams;

  if (typeof key !== 'string' || typeof login !== 'string') {
    return (
      <p className='text-sm text-muted-foreground'>
        This reset link is incomplete.{' '}
        <Link href='/forgot-password' className='underline'>
          Get a new link
        </Link>
      </p>
    );
  }

  return <ResetPasswordForm resetKey={key} login={login} />;
}
