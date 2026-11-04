'use client';

import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

// Wait this long after the last key press before searching.
const DEBOUNCE_MS = 300;

type SearchFilterProps = {
  /** The search currently in the URL. */
  value: string;
  onChange: (value: string) => void;
};

/**
 * Search box that applies the search shortly after typing stops, or on Enter.
 * Keeps its own text, so typing isn't interrupted while the page updates.
 */
export function SearchFilter({ value, onChange }: SearchFilterProps) {
  const [text, setText] = useState(value);

  useEffect(() => {
    if (text.trim() === value) {
      return;
    }

    const timer = setTimeout(() => onChange(text.trim()), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text, value, onChange]);

  return (
    <form
      role='search'
      onSubmit={(event) => {
        event.preventDefault();
        onChange(text.trim());
      }}
      className='relative'
    >
      <Search className='pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground' />
      <Input
        type='search'
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder='Search by name'
        aria-label='Search pets by name'
        className='px-8 [&::-webkit-search-cancel-button]:hidden'
      />
      {text && (
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          aria-label='Clear search'
          className='absolute top-1/2 right-0.5 -translate-y-1/2'
          onClick={() => {
            setText('');
            onChange('');
          }}
        >
          <X />
        </Button>
      )}
    </form>
  );
}
