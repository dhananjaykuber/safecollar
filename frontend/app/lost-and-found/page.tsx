import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PetCard } from '@/components/pets/pet-card';
import {
  StatusFilter,
  type PetStatus,
} from '@/components/pets/status-filter';
import { Skeleton } from '@/components/ui/skeleton';
import { getPets } from '@/lib/pets';

export const metadata: Metadata = {
  title: 'Lost & Found | SafeCollar',
  description: 'Missing and found pets reported on SafeCollar.',
};

const EMPTY_MESSAGES: Record<PetStatus, string> = {
  missing: 'No missing pets right now.',
  found: 'No found pets right now.',
};

export default function LostAndFoundPage({
  searchParams,
}: PageProps<'/lost-and-found'>) {
  return (
    <main className='mx-auto flex w-full max-w-6xl flex-col gap-6 p-6'>
      <div className='flex flex-col gap-1'>
        <h1 className='text-3xl font-semibold'>Lost &amp; Found</h1>
        <p className='text-muted-foreground'>
          Pets reported missing or found by the community.
        </p>
      </div>

      {/* searchParams is URL data, so it's read below a Suspense boundary. */}
      <Suspense fallback={<PetGridSkeleton />}>
        <PetResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function PetResults({
  searchParams,
}: {
  searchParams: PageProps<'/lost-and-found'>['searchParams'];
}) {
  const { status: param } = await searchParams;
  // Missing pets are shown by default, and for unknown values.
  const status: PetStatus = param === 'found' ? 'found' : 'missing';
  const pets = (await getPets()).filter((pet) => pet.petStatus === status);

  return (
    <>
      <StatusFilter current={status} />

      {pets.length === 0 ? (
        <p className='py-12 text-center text-muted-foreground'>
          {EMPTY_MESSAGES[status]}
        </p>
      ) : (
        <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {pets.map((pet) => (
            <PetCard key={pet.id} pet={pet} />
          ))}
        </div>
      )}
    </>
  );
}

function PetGridSkeleton() {
  return (
    <>
      <Skeleton className='h-7 w-40' />
      <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className='aspect-4/3 rounded-xl' />
        ))}
      </div>
    </>
  );
}
