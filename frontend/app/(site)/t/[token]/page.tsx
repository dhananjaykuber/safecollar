import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { PetDetails, PetDetailsSkeleton } from '@/components/pets/pet-details';
import { getPetByQrToken } from '@/lib/pets';

/**
 * Where a pet's QR code leads: /t/<secret token>. Only someone holding the
 * tag knows the token, so this page may show a safe pet's contacts.
 */
export async function generateMetadata({
  params,
}: PageProps<'/t/[token]'>): Promise<Metadata> {
  const { token } = await params;
  const pet = await getPetByQrToken(token);

  return {
    title: pet ? `${pet.title} | SafeCollar` : 'SafeCollar',
    // The token is in the URL: keep it out of search results and Referer headers.
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
  };
}

export default function ScannedPetPage({ params }: PageProps<'/t/[token]'>) {
  return (
    <main className='mx-auto flex w-full max-w-5xl flex-col gap-6 p-6'>
      <Suspense fallback={<PetDetailsSkeleton />}>
        <ScannedPet params={params} />
      </Suspense>
    </main>
  );
}

async function ScannedPet({
  params,
}: {
  params: PageProps<'/t/[token]'>['params'];
}) {
  const { token } = await params;
  const pet = await getPetByQrToken(token);

  if (!pet) {
    notFound();
  }

  return <PetDetails pet={pet} scanned />;
}
