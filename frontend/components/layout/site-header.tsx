import { Suspense } from 'react';
import Link from 'next/link';
import { PawPrint } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { UserMenu } from '@/components/layout/user-menu';
import { buttonVariants } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/session';

/** Site header: logo and links on the left, account on the right. */
export function SiteHeader() {
  return (
    <header className='sticky top-0 z-40 border-b bg-background/80 backdrop-blur'>
      <div className='mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-6'>
        <nav className='flex items-center gap-6'>
          <Link href='/' className='flex items-center gap-2 text-lg font-bold'>
            <span className='flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground'>
              <PawPrint className='size-5' />
            </span>
            <span className='hidden sm:inline'>SafeCollar</span>
          </Link>
          <Link
            href='/lost-and-found'
            className='text-sm text-muted-foreground hover:text-foreground'
          >
            Lost &amp; Found
          </Link>
        </nav>

        <div className='flex items-center gap-2'>
          <ThemeToggle />
          {/* Reads the login cookie, so it renders at request time. */}
          <Suspense fallback={<div className='size-8 rounded-full bg-muted' />}>
            <Account />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function Account() {
  const user = await getCurrentUser();

  if (user) {
    const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
    return <UserMenu email={user.email} name={name} />;
  }

  return (
    <div className='flex items-center gap-2'>
      <Link
        href='/login'
        className={buttonVariants({ variant: 'ghost', size: 'sm' })}
      >
        Log in
      </Link>
      <Link href='/register' className={buttonVariants({ size: 'sm' })}>
        Register
      </Link>
    </div>
  );
}
