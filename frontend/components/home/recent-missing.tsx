import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { SectionHeading } from '@/components/home/section-heading';
import { PetCard } from '@/components/pets/pet-card';
import { buttonVariants } from '@/components/ui/button';
import { getPets } from '@/lib/pets';

const SHOWN = 6;

/** The most recently reported missing pets, with a link to all of them. */
export async function RecentMissing() {
  const { pets } = await getPets({ petStatus: 'missing' });

  return (
    <section className='flex flex-col gap-8'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <SectionHeading
          icon={Search}
          label='Help find them'
          title='Recently missing'
          description='Have you seen any of them? Tap a pet to contact the owner.'
        />
        <Link
          href='/lost-and-found'
          className={buttonVariants({ variant: 'outline' })}
        >
          View all
          <ArrowRight />
        </Link>
      </div>

      {pets.length === 0 ? (
        <p className='rounded-3xl border border-dashed py-16 text-center text-muted-foreground'>
          No pets are missing right now. 🎉
        </p>
      ) : (
        <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {pets.slice(0, SHOWN).map((pet) => (
            <PetCard key={pet.id} pet={pet} />
          ))}
        </div>
      )}
    </section>
  );
}
