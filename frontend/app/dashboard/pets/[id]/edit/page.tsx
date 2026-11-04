import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import { PetForm } from '@/components/dashboard/pet-form';
import { Skeleton } from '@/components/ui/skeleton';
import { getOwnPet, getPetTerms } from '@/lib/pets';
import { getAuthToken, getCurrentUser } from '@/lib/session';

export const metadata: Metadata = {
  title: 'Edit pet | SafeCollar',
};

export default function EditPetPage({
  params,
}: PageProps<'/dashboard/pets/[id]/edit'>) {
  return (
    <div className='flex max-w-2xl flex-col gap-6 p-6'>
      <h1 className='text-3xl font-semibold'>Edit pet</h1>

      {/* Reads cookies and params, so it renders at request time. */}
      <Suspense fallback={<FormSkeleton />}>
        <EditPet params={params} />
      </Suspense>
    </div>
  );
}

async function EditPet({
  params,
}: {
  params: PageProps<'/dashboard/pets/[id]/edit'>['params'];
}) {
  const [{ id }, user, token] = await Promise.all([
    params,
    getCurrentUser(),
    getAuthToken(),
  ]);

  // The layout already checks this; it's here so TypeScript knows both exist.
  if (!user || !token) {
    redirect('/login');
  }

  const petId = Number.parseInt(id, 10);

  if (!petId) {
    notFound();
  }

  const [pet, { species, breeds }] = await Promise.all([
    getOwnPet(token, user.databaseId, petId),
    getPetTerms(),
  ]);

  // Missing, or someone else's pet.
  if (!pet) {
    notFound();
  }

  return <PetForm species={species} breeds={breeds} pet={pet} />;
}

function FormSkeleton() {
  return (
    <div className='flex flex-col gap-4'>
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className='h-14 w-full' />
      ))}
    </div>
  );
}
