import Link from 'next/link';
import { HandHeart, Heart, MapPin, PawPrint, Search } from 'lucide-react';
import { PawPrints } from '@/components/home/paw-prints';
import { buttonVariants } from '@/components/ui/button';
import { ADD_PET_HREF, REPORT_FOUND_HREF } from '@/lib/constants';

/** Homepage intro: text and actions on the left, a paw illustration on the right. */
export function Hero() {
  return (
    <section className='relative isolate overflow-hidden rounded-3xl bg-accent/60 px-6 py-14 sm:px-12 sm:py-20'>
      <PawPrints className='-z-10 text-primary/10' />

      <div className='grid items-center gap-12 md:grid-cols-2'>
        <div className='flex flex-col gap-6'>
          <span className='inline-flex w-fit items-center gap-2 rounded-full bg-background/80 px-3 py-1 text-sm font-medium text-primary-strong'>
            <Heart className='size-4 fill-current' />
            Every pet deserves a way home
          </span>
          <h1 className='text-4xl font-bold tracking-tight sm:text-5xl'>
            Lost a furry friend?{' '}
            <span className='text-primary-strong'>Let&apos;s find them.</span>
          </h1>
          <p className='max-w-md text-lg text-muted-foreground'>
            Report a missing pet in one tap, and let neighbours who spot them
            call you straight away.
          </p>
          <div className='flex flex-wrap gap-3'>
            <Link
              href='/lost-and-found'
              className={buttonVariants({ size: 'lg' })}
            >
              <Search />
              See missing pets
            </Link>
            <Link
              href={ADD_PET_HREF}
              className={buttonVariants({ variant: 'outline', size: 'lg' })}
            >
              <PawPrint />
              Register your pet
            </Link>
          </div>
          <Link
            href={REPORT_FOUND_HREF}
            className='flex w-fit items-center gap-1.5 text-sm font-medium text-primary-strong hover:underline'
          >
            <HandHeart className='size-4' />
            Found a pet? Report it here
          </Link>
        </div>

        <PawIllustration />
      </div>
    </section>
  );
}

/** A big paw in an orange circle, with two floating "cards". Decorative. */
function PawIllustration() {
  return (
    <div aria-hidden className='relative mx-auto aspect-square w-full max-w-sm'>
      <div className='absolute inset-6 rounded-full bg-primary/15' />
      <div className='absolute inset-14 flex items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl'>
        <PawPrint className='size-1/2' />
      </div>

      <div className='absolute top-6 left-0 flex items-center gap-2 rounded-2xl bg-card px-3 py-2 text-sm shadow-lg'>
        <span className='size-2 rounded-full bg-destructive' />
        Missing near you
      </div>
      <div className='absolute right-0 bottom-8 flex items-center gap-2 rounded-2xl bg-card px-3 py-2 text-sm shadow-lg'>
        <MapPin className='size-4 text-primary-strong' />
        Last seen: MG Road
      </div>
    </div>
  );
}
