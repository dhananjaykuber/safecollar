import type { Metadata } from 'next';
import { PetCard } from '@/components/pets/pet-card';
import { getPets } from '@/lib/pets';

export const metadata: Metadata = {
  title: 'Lost & Found | SafeCollar',
  description: 'Missing and found pets reported on SafeCollar.',
};

export default async function LostAndFoundPage() {
  const pets = await getPets();

  return (
    <main className='mx-auto flex w-full max-w-6xl flex-col gap-6 p-6'>
      <div className='flex flex-col gap-1'>
        <h1 className='text-3xl font-semibold'>Lost &amp; Found</h1>
        <p className='text-muted-foreground'>
          Pets reported missing or found by the community.
        </p>
      </div>

      {pets.length === 0 ? (
        <p className='py-12 text-center text-muted-foreground'>
          No pets found.
        </p>
      ) : (
        <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {pets.map((pet) => (
            <PetCard key={pet.id} pet={pet} />
          ))}
        </div>
      )}
    </main>
  );
}
