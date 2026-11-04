import Link from 'next/link';
import { Home, PawPrint, Search } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

/** The "page not found" message, used by both not-found pages. */
export function NotFoundContent() {
  return (
    <main className='mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 px-6 py-20 text-center'>
      <div className='flex size-20 items-center justify-center rounded-full bg-accent text-primary-strong'>
        <PawPrint className='size-10' />
      </div>
      <div className='flex flex-col gap-2'>
        <p className='text-sm font-semibold tracking-wide text-primary-strong uppercase'>
          404
        </p>
        <h1 className='text-3xl font-bold tracking-tight'>
          We couldn&apos;t find that page
        </h1>
        <p className='text-muted-foreground'>
          It may have wandered off, or the pet it belonged to has been removed.
        </p>
      </div>
      <div className='flex flex-wrap justify-center gap-3'>
        <Link href='/' className={buttonVariants()}>
          <Home />
          Go home
        </Link>
        <Link
          href='/lost-and-found'
          className={buttonVariants({ variant: 'outline' })}
        >
          <Search />
          See missing pets
        </Link>
      </div>
    </main>
  );
}
