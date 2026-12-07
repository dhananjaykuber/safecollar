import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { VerifyEmailForm } from '@/components/auth/verify-email-form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata: Metadata = {
  title: 'Confirm your email | SafeCollar',
  // The token is in the URL: keep it out of search results and Referer headers.
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

/** Where the confirmation email links to: /verify-email?user=12&token=… */
export default function VerifyEmailPage({
  searchParams,
}: PageProps<'/verify-email'>) {
  return (
    <main className='flex flex-1 items-center justify-center p-6'>
      <Card className='w-full max-w-sm'>
        <CardHeader>
          <CardTitle>Confirm your email</CardTitle>
          <CardDescription>
            One click and your SafeCollar account is ready.
          </CardDescription>
        </CardHeader>
        <CardContent className='flex flex-col gap-4'>
          {/* The user and token come from the URL, so they're read below Suspense. */}
          <Suspense fallback={<Skeleton className='h-10 w-full' />}>
            <VerifyEmail searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}

async function VerifyEmail({
  searchParams,
}: {
  searchParams: PageProps<'/verify-email'>['searchParams'];
}) {
  const { user, token } = await searchParams;
  const userId = typeof user === 'string' ? Number.parseInt(user, 10) : NaN;

  if (!userId || typeof token !== 'string' || !token) {
    return (
      <p className='text-sm text-muted-foreground'>
        This link is incomplete.{' '}
        <Link href='/login' className='underline'>
          Log in to get a new link
        </Link>
      </p>
    );
  }

  return <VerifyEmailForm userId={userId} token={token} />;
}
