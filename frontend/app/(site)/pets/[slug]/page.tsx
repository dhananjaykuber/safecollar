import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PetDetails, PetDetailsSkeleton } from '@/components/pets/pet-details';
import { getPetBySlug, getPets } from '@/lib/pets';

// Prerenders the first page of pets; the rest render on their first visit.
export async function generateStaticParams() {
  const { pets } = await getPets();

  return pets.map((pet) => ({ slug: pet.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/pets/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const pet = await getPetBySlug(slug);

  // Pet pages can show owners' phone numbers, so keep them out of search
  // results. Sharing links (e.g. on WhatsApp) still works.
  const robots = { index: false, follow: false };

  if (!pet) {
    return { robots };
  }

  const image = pet.featuredImage?.node.sourceUrl;

  return {
    title: `${pet.title} | SafeCollar`,
    robots,
    openGraph: image ? { images: [image] } : undefined,
  };
}

export default function PetPage({
  params,
  searchParams,
}: PageProps<'/pets/[slug]'>) {
  return (
    <main className='mx-auto flex w-full max-w-5xl flex-col gap-6 p-6'>
      <Link
        href='/lost-and-found'
        className='flex items-center gap-1 self-start text-sm text-muted-foreground hover:text-foreground'
      >
        <ArrowLeft className='size-4' />
        Back to Lost &amp; Found
      </Link>

      <Suspense fallback={<PetDetailsSkeleton />}>
        <PetContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function PetContent({
  params,
  searchParams,
}: {
  params: PageProps<'/pets/[slug]'>['params'];
  searchParams: PageProps<'/pets/[slug]'>['searchParams'];
}) {
  const [{ slug }, { from }] = await Promise.all([params, searchParams]);
  const pet = await getPetBySlug(slug);

  if (!pet) {
    notFound();
  }

  // Opened by scanning the pet's QR code (see app/p/[id]/route.ts).
  return <PetDetails pet={pet} fromQr={from === 'qr'} />;
}
