'use client';

import type { Term } from '@/lib/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type TermSelectProps = {
  field: {
    id: string;
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    'aria-invalid': boolean;
  };
  terms: Term[];
  placeholder: string;
};

/** A select of taxonomy terms; the value is the term slug. */
export function TermSelect({ field, terms, placeholder }: TermSelectProps) {
  const items = terms.map((term) => ({ value: term.slug, label: term.name }));

  return (
    <Select
      items={items}
      value={field.value || null}
      onValueChange={(value) => field.onChange(value ?? '')}
    >
      <SelectTrigger
        id={field.id}
        aria-invalid={field['aria-invalid']}
        onBlur={field.onBlur}
        className='w-full'
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
