'use client';

import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { SearchFilter } from '@/components/pets/search-filter';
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

/** Search, status, species and breed filters for Lost & Found, kept in the URL. */
export function PetFilters({ filters, species, breeds }: PetFiltersProps) {
  const router = useRouter();

  // Changing a filter goes back to page 1.
  const update = (changes: Partial<Filters>) => {
    router.push(filtersHref({ ...filters, ...changes }), { scroll: false });
  };

  // Bumped by Clear to empty the search box, which keeps its own text.
  const [searchKey, setSearchKey] = useState(0);
  const hasClearable = !!(filters.species || filters.breed || filters.q);

  const clear = () => {
    setSearchKey((key) => key + 1);
    update({ species: '', breed: '', q: '' });
  };

  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between'>
        <CardTitle>Filter pets</CardTitle>
        {hasClearable && (
          <Button variant='ghost' size='sm' onClick={clear}>
            Clear
          </Button>
        )}
      </CardHeader>

      <CardContent className='flex flex-col gap-6'>
        <SearchFilter
          key={searchKey}
          value={filters.q}
          onChange={(q) => update({ q })}
        />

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
