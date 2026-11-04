import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PetCard } from '@/components/pets/pet-card';
import { PetFilters } from '@/components/pets/pet-filters';
import { PetPagination } from '@/components/pets/pet-pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { filtersHref, type Filters, type PetStatus } from '@/lib/pet-filters';
import { PETS_PER_PAGE } from '@/lib/constants';
import { getPetTerms, getPets } from '@/lib/pets';

export const metadata: Metadata = {
  title: 'Lost & Found | SafeCollar',
  description: 'Missing and found pets reported on SafeCollar.',
};

/** A search param can repeat (?a=1&a=2); use the first value. */
function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? '';
}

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
  const params = await searchParams;
  const filters: Filters = {
    // Missing pets are shown by default, and for unknown values.
    status: first(params.status) === 'found' ? 'found' : 'missing',
    species: first(params.species),
    breed: first(params.breed),
  };

  const page = Math.max(1, Number.parseInt(first(params.page), 10) || 1);

  const [{ pets, total }, terms] = await Promise.all([
    getPets({
      petStatus: filters.status,
      species: filters.species,
      breed: filters.breed,
      page,
    }),
    getPetTerms(),
  ]);

  const totalPages = Math.ceil(total / PETS_PER_PAGE);
  const isFiltered = !!(filters.species || filters.breed);

  return (
    <>
      <PetFilters
        filters={filters}
        species={terms.species}
        breeds={terms.breeds}
      />

      {pets.length === 0 ? (
        <p className='py-12 text-center text-muted-foreground'>
          {isFiltered
            ? 'No pets match these filters.'
            : EMPTY_MESSAGES[filters.status]}
        </p>
      ) : (
        <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {pets.map((pet) => (
            <PetCard key={pet.id} pet={pet} />
          ))}
        </div>
      )}

      <PetPagination
        page={page}
        totalPages={totalPages}
        pageHref={(p) => filtersHref(filters, p)}
      />
    </>
  );
}

function PetGridSkeleton() {
  return (
    <>
      <div className='flex flex-col gap-4 sm:flex-row sm:justify-between'>
        <Skeleton className='h-7 w-40' />
        <Skeleton className='h-8 w-full sm:w-md' />
      </div>
      <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className='aspect-4/3 rounded-xl' />
        ))}
      </div>
    </>
  );
}
