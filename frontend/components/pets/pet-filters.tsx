'use client';

import { useRouter } from 'next/navigation';
import { StatusFilter } from '@/components/pets/status-filter';
import { TermFilter } from '@/components/pets/term-filter';
import { filtersHref, type Filters } from '@/lib/pet-filters';
import type { Term } from '@/lib/types';

type PetFiltersProps = {
  filters: Filters;
  species: Term[];
  /** Breeds to offer; already narrowed to the selected species. */
  breeds: Term[];
};

/** Status, species and breed filters for Lost & Found, kept in the URL. */
export function PetFilters({ filters, species, breeds }: PetFiltersProps) {
  const router = useRouter();

  // Changing a filter goes back to page 1.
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
