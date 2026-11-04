import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PetCard } from '@/components/pets/pet-card';
import { getPets } from '@/lib/pets';

const SHOWN = 6;

/** The most recently reported missing pets, with a link to all of them. */
export async function RecentMissing() {
  const { pets } = await getPets({ petStatus: 'missing' });

  return (
    <section className='flex flex-col gap-6'>
      <div className='flex items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <h2 className='text-2xl font-semibold'>Recently missing</h2>
          <p className='text-muted-foreground'>
            Have you seen any of them? Tap a pet to contact the owner.
          </p>
        </div>
        <Link
          href='/lost-and-found'
          className='flex shrink-0 items-center gap-1 text-sm font-medium hover:underline'
        >
          View all
          <ArrowRight className='size-4' />
        </Link>
      </div>

      {pets.length === 0 ? (
        <p className='rounded-xl border border-dashed py-12 text-center text-muted-foreground'>
          No pets are missing right now.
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
