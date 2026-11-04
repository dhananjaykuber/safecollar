import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Plus } from 'lucide-react';
import { OwnPetCard } from '@/components/dashboard/own-pet-card';
import { PetPagination } from '@/components/pets/pet-pagination';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ADD_PET_HREF, PETS_PER_PAGE } from '@/lib/constants';
import { getOwnPets } from '@/lib/pets';
import { getAuthToken, getCurrentUser } from '@/lib/session';

export const metadata: Metadata = {
  title: 'Dashboard | SafeCollar',
};

export default function DashboardPage({
  searchParams,
}: PageProps<'/dashboard'>) {
  return (
    <div className='flex flex-col gap-6 p-6'>
      <div className='flex items-center justify-between gap-4'>
        <h1 className='text-3xl font-semibold'>My pets</h1>
        <Link href={ADD_PET_HREF} className={buttonVariants()}>
          <Plus />
          Add pet
        </Link>
      </div>

      {/* Reads cookies and searchParams, so it renders at request time. */}
      <Suspense fallback={<PetGridSkeleton />}>
        <OwnPets searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function OwnPets({
  searchParams,
}: {
  searchParams: PageProps<'/dashboard'>['searchParams'];
}) {
  const [{ page: param }, user, token] = await Promise.all([
    searchParams,
    getCurrentUser(),
    getAuthToken(),
  ]);

  // The layout already checks this; it's here so TypeScript knows both exist.
  if (!user || !token) {
    redirect('/login');
  }

  const page = Math.max(1, Number.parseInt(String(param ?? ''), 10) || 1);
  const { pets, total } = await getOwnPets(token, user.databaseId, page);
  const totalPages = Math.ceil(total / PETS_PER_PAGE);

  if (pets.length === 0 && page === 1) {
    return (
      <div className='flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-6 text-center'>
        <p className='text-muted-foreground'>
          You haven&apos;t added any pets yet.
        </p>
        <Link
          href={ADD_PET_HREF}
          className={buttonVariants({ variant: 'outline' })}
        >
          <Plus />
          Add your first pet
        </Link>
      </div>
    );
  }

  return (
    <>
      {pets.length === 0 ? (
        <p className='py-12 text-center text-muted-foreground'>
          No pets on this page.
        </p>
      ) : (
        <div className='grid gap-6 sm:grid-cols-2 xl:grid-cols-3'>
          {pets.map((pet) => (
            <OwnPetCard key={pet.id} pet={pet} />
          ))}
        </div>
      )}

      <PetPagination
        page={page}
        totalPages={totalPages}
        pageHref={(p) => (p > 1 ? `/dashboard?page=${p}` : '/dashboard')}
      />
    </>
  );
}

function PetGridSkeleton() {
  return (
    <div className='grid gap-6 sm:grid-cols-2 xl:grid-cols-3'>
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className='aspect-4/3 rounded-xl' />
      ))}
    </div>
  );
}
