'use client';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import type { Term } from '@/lib/types';

type Option = { value: string; label: string };

type TermFilterProps = {
  terms: Term[];
  /** Selected term slug, or empty for none. */
  value: string;
  onChange: (slug: string) => void;
  placeholder: string;
};

/** A searchable dropdown of taxonomy terms, with a button to clear it. */
export function TermFilter({
  terms,
  value,
  onChange,
  placeholder,
}: TermFilterProps) {
  const options: Option[] = terms.map((term) => ({
    value: term.slug,
    label: term.name,
  }));
  const selected = options.find((option) => option.value === value) ?? null;

  return (
    <Combobox
      items={options}
      value={selected}
      onValueChange={(option) => onChange(option?.value ?? '')}
      isItemEqualToValue={(item, current) => item.value === current.value}
    >
      <ComboboxInput
        placeholder={placeholder}
        showClear={!!selected}
        className='w-full sm:w-56'
      />
      <ComboboxContent>
        <ComboboxEmpty>No results.</ComboboxEmpty>
        <ComboboxList>
          {(option: Option) => (
            <ComboboxItem key={option.value} value={option}>
              {option.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
