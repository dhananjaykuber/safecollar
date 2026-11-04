'use client';

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { StatusFilter } from '@/components/pets/status-filter';
import { TermFilter } from '@/components/pets/term-filter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

  const hasTermFilters = !!(filters.species || filters.breed);

  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between'>
        <CardTitle>Filter pets</CardTitle>
        {hasTermFilters && (
          <Button
            variant='ghost'
            size='sm'
            onClick={() => update({ species: '', breed: '' })}
          >
            Clear
          </Button>
        )}
      </CardHeader>

      <CardContent className='flex flex-col gap-6'>
        <FilterGroup title='Status'>
          <StatusFilter
            value={filters.status}
            onChange={(status) => update({ status })}
          />
        </FilterGroup>

        <FilterGroup title='Species'>
          <TermFilter
            terms={species}
            value={filters.species}
            // A breed from the old species may not fit the new one.
            onChange={(slug) => update({ species: slug, breed: '' })}
            placeholder='All species'
          />
        </FilterGroup>

        <FilterGroup title='Breed'>
          <TermFilter
            terms={breeds}
            value={filters.breed}
            onChange={(slug) => update({ breed: slug })}
            placeholder='All breeds'
          />
        </FilterGroup>
      </CardContent>
    </Card>
  );
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className='flex flex-col gap-2'>
      <p className='text-sm font-medium'>{title}</p>
      {children}
    </div>
  );
}
