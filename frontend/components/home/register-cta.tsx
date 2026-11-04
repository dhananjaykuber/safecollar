import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { ADD_PET_HREF } from '@/lib/constants';

/** Closing call to action to register a pet. */
export function RegisterCta() {
  return (
    <section className='flex flex-col items-center gap-4 rounded-xl border p-10 text-center'>
      <h2 className='text-2xl font-semibold'>
        Get your pet&apos;s details ready before you need them
      </h2>
      <p className='max-w-xl text-muted-foreground'>
        It takes a minute. If the worst happens, you can report them missing
        straight away, with the photo and contacts already filled in.
      </p>
      <Link href={ADD_PET_HREF} className={buttonVariants({ size: 'lg' })}>
        Register your pet
      </Link>
    </section>
  );
}
