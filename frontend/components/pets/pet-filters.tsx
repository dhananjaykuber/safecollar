'use client';

import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { SearchFilter } from '@/components/pets/search-filter';
import { StatusFilter } from '@/components/pets/status-filter';
import { TermFilter } from '@/components/pets/term-filter';
import { SlidersHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { filtersHref, type Filters } from '@/lib/pet-filters';
import type { Term } from '@/lib/types';

type PetFiltersProps = {
  filters: Filters;
  species: Term[];
  /** Breeds to offer; already narrowed to the selected species. */
  breeds: Term[];
};

/**
 * Search, status, species and breed filters for Lost & Found, kept in the URL.
 * Wide screens: a sidebar card. Small screens: a bar that opens a bottom sheet.
 */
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

  // How many filters differ from the defaults, shown on the mobile bar.
  const activeCount = [
    filters.q,
    filters.species,
    filters.breed,
    filters.status !== 'missing',
  ].filter(Boolean).length;

  const clearButton = hasClearable && (
    <Button variant='ghost' size='sm' onClick={clear}>
      Clear
    </Button>
  );

  const fields = (
    <>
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
    </>
  );

  return (
    <>
      {/* Wide screens: the full filters in a sidebar card. */}
      <Card className='hidden lg:flex'>
        <CardHeader className='flex flex-row items-center justify-between'>
          <CardTitle>Filter pets</CardTitle>
          {clearButton}
        </CardHeader>
        <CardContent className='flex flex-col gap-6'>{fields}</CardContent>
      </Card>

      {/* Small screens: a bar that opens the same filters in a sheet. */}
      <Sheet>
        <Card className='py-3 lg:hidden'>
          <CardHeader className='flex flex-row items-center justify-between'>
            <CardTitle className='flex items-center gap-2'>
              Filter pets
              {activeCount > 0 && (
                <Badge variant='secondary'>{activeCount}</Badge>
              )}
            </CardTitle>
            <SheetTrigger
              render={
                <Button
                  variant='outline'
                  size='icon'
                  aria-label='Open filters'
                />
              }
            >
              <SlidersHorizontal />
            </SheetTrigger>
          </CardHeader>
        </Card>

        <SheetContent
          side='bottom'
          showCloseButton={false}
          className='max-h-[85svh] overflow-y-auto'
        >
          <SheetHeader className='flex-row items-center justify-between'>
            <SheetTitle>Filter pets</SheetTitle>
            {clearButton}
          </SheetHeader>
          {/* Filters apply as you change them; the results update behind. */}
          <div className='flex flex-col gap-6 px-4'>{fields}</div>
          <SheetFooter>
            <SheetClose render={<Button />}>Show results</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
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
