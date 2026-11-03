'use client';

import { useRouter } from 'next/navigation';
import { StatusFilter, type PetStatus } from '@/components/pets/status-filter';
import { TermFilter } from '@/components/pets/term-filter';
import type { Term } from '@/lib/types';

export type Filters = {
  status: PetStatus;
  species: string;
  breed: string;
};

type PetFiltersProps = {
  filters: Filters;
  species: Term[];
  /** Breeds to offer; already narrowed to the selected species. */
  breeds: Term[];
};

/**
 * Builds the Lost & Found URL for a set of filters.
 * Missing is the default, so it's left out of the URL.
 */
function filtersHref({ status, species, breed }: Filters): string {
  const params = new URLSearchParams();

  if (status !== 'missing') params.set('status', status);
  if (species) params.set('species', species);
  if (breed) params.set('breed', breed);

  const query = params.toString();
  return query ? `/lost-and-found?${query}` : '/lost-and-found';
}

/** Status, species and breed filters for Lost & Found, kept in the URL. */
export function PetFilters({ filters, species, breeds }: PetFiltersProps) {
  const router = useRouter();

  const update = (changes: Partial<Filters>) => {
    router.push(filtersHref({ ...filters, ...changes }), { scroll: false });
  };

  return (
    <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
      <StatusFilter
        value={filters.status}
        onChange={(status) => update({ status })}
      />

      <div className='flex flex-col gap-2 sm:flex-row'>
        <TermFilter
          terms={species}
          value={filters.species}
          // A breed from the old species may not fit the new one.
          onChange={(slug) => update({ species: slug, breed: '' })}
          placeholder='All species'
        />
        <TermFilter
          terms={breeds}
          value={filters.breed}
          onChange={(slug) => update({ breed: slug })}
          placeholder='All breeds'
        />
      </div>
    </div>
  );
}
