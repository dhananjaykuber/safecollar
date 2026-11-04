import { Suspense, type ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { getCurrentUser } from '@/lib/session';

/**
 * Auth pages (login, register, password reset) are only for logged-out
 * users; logged-in users are sent to the dashboard.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      {/* Reads cookies, so it renders at request time. */}
      <Suspense fallback={null}>
        <RedirectIfLoggedIn>{children}</RedirectIfLoggedIn>
      </Suspense>
      <SiteFooter />
    </>
  );
}

async function RedirectIfLoggedIn({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  if (user) {
    redirect('/dashboard');
  }

  return children;
}
