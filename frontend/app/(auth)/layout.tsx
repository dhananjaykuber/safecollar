import { Suspense, type ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';

/**
 * Login and register are only for logged-out users;
 * logged-in users are sent to the dashboard.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    // Reads cookies, so it renders at request time.
    <Suspense fallback={null}>
      <RedirectIfLoggedIn>{children}</RedirectIfLoggedIn>
    </Suspense>
  );
}

async function RedirectIfLoggedIn({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  if (user) {
    redirect('/dashboard');
  }

  return children;
}
