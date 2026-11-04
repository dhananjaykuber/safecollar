import Link from 'next/link';
import { PawPrint } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { ADD_PET_HREF } from '@/lib/constants';

/** Closing call to action to register a pet. */
export function RegisterCta() {
  return (
    <section className='relative isolate flex flex-col items-center gap-5 overflow-hidden rounded-3xl bg-linear-to-br from-accent to-secondary px-6 py-14 text-center'>
      <PawPrint
        aria-hidden
        className='absolute -top-6 -left-6 -z-10 size-32 -rotate-12 text-primary/10'
      />
      <PawPrint
        aria-hidden
        className='absolute -right-8 -bottom-8 -z-10 size-40 rotate-12 text-primary/10'
      />

      <h2 className='max-w-xl text-3xl font-bold tracking-tight'>
        Get your pet&apos;s details ready before you need them
      </h2>
      <p className='max-w-xl text-muted-foreground'>
        It takes a minute. If the worst happens, you can report them missing
        straight away, with the photo and contacts already filled in.
      </p>
      <Link href={ADD_PET_HREF} className={buttonVariants({ size: 'lg' })}>
        <PawPrint />
        Register your pet
      </Link>
    </section>
  );
}
