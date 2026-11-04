import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { ChangePasswordForm } from '@/components/dashboard/change-password-form';
import { ProfileForm } from '@/components/dashboard/profile-form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getCurrentUser } from '@/lib/session';

export const metadata: Metadata = {
  title: 'Profile | SafeCollar',
};

export default function ProfilePage() {
  return (
    <div className='flex max-w-2xl flex-col gap-6 p-6'>
      <h1 className='text-3xl font-semibold'>Profile</h1>

      <Card>
        <CardHeader>
          <CardTitle>Your details</CardTitle>
          <CardDescription>
            Your name is shown in the account menu.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Reads cookies, so it renders at request time. */}
          <Suspense fallback={<Skeleton className='h-40 w-full' />}>
            <Details />
          </Suspense>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>
            Changing your password logs you out on your other devices.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}

async function Details() {
  const user = await getCurrentUser();

  // The layout already checks this; it's here so TypeScript knows it exists.
  if (!user) {
    redirect('/login');
  }

  return (
    <ProfileForm
      email={user.email}
      firstName={user.firstName ?? ''}
      lastName={user.lastName ?? ''}
    />
  );
}
