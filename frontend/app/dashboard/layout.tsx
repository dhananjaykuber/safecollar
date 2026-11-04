import { Suspense, type ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Separator } from '@/components/ui/separator';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { getCurrentUser } from '@/lib/session';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <DashboardSidebar />

      <SidebarInset>
        <header className='flex h-14 items-center gap-2 border-b px-4'>
          <SidebarTrigger />
          <Separator orientation='vertical' className='h-4' />
          <span className='font-medium'>Dashboard</span>
          <div className='ml-auto'>
            <ThemeToggle />
          </div>
        </header>

        {/* Reads cookies, so it renders at request time. */}
        <Suspense fallback={null}>
          <RequireUser>{children}</RequireUser>
        </Suspense>
      </SidebarInset>
    </SidebarProvider>
  );
}

/**
 * Dashboard pages are only for logged-in users.
 */
async function RequireUser({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  return children;
}
