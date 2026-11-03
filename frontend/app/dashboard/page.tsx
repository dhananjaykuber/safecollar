import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';

export const metadata: Metadata = {
  title: 'Dashboard | SafeCollar',
};

export default function DashboardPage() {
  return (
    <main className='mx-auto flex w-full max-w-6xl flex-col gap-6 p-6'>
      <h1 className='text-3xl font-semibold'>Dashboard</h1>

      {/* Reads cookies, so it renders at request time. */}
      <Suspense fallback={<p className='text-muted-foreground'>Loading…</p>}>
        <Welcome />
      </Suspense>
    </main>
  );
}

async function Welcome() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <p className='text-muted-foreground'>
      Logged in as {user.email}. Your pets will show up here.
    </p>
  );
}
