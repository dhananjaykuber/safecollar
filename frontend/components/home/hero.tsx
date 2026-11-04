import Link from 'next/link';
import { PawPrint } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { ADD_PET_HREF } from '@/lib/constants';

/** Homepage intro with the two main actions. */
export function Hero() {
  return (
    <section className='flex flex-col items-center gap-6 py-16 text-center sm:py-24'>
      <div className='flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary'>
        <PawPrint className='size-7' />
      </div>
      <div className='flex max-w-2xl flex-col gap-3'>
        <h1 className='text-4xl font-semibold tracking-tight sm:text-5xl'>
          Help lost pets find their way home
        </h1>
        <p className='text-lg text-muted-foreground'>
          Report a missing pet in one tap, or help a neighbour find theirs.
        </p>
      </div>
      <div className='flex flex-wrap justify-center gap-3'>
        <Link href='/lost-and-found' className={buttonVariants({ size: 'lg' })}>
          See missing pets
        </Link>
        <Link
          href={ADD_PET_HREF}
          className={buttonVariants({ variant: 'outline', size: 'lg' })}
        >
          Register your pet
        </Link>
      </div>
    </section>
  );
}
