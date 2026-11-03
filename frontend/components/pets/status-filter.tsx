'use client';

import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

export const STATUSES = [
  { value: 'missing', label: 'Missing' },
  { value: 'found', label: 'Found' },
] as const;

export type PetStatus = (typeof STATUSES)[number]['value'];

type StatusFilterProps = {
  value: PetStatus;
  onChange: (status: PetStatus) => void;
};

/** Radio buttons to switch between missing and found pets. */
export function StatusFilter({ value, onChange }: StatusFilterProps) {
  return (
    <RadioGroup
      value={value}
      onValueChange={(status) => onChange(status as PetStatus)}
      aria-label='Filter by status'
      className='flex w-auto gap-6'
    >
      {STATUSES.map((status) => (
        <Label key={status.value} className='cursor-pointer gap-2'>
          <RadioGroupItem value={status.value} />
          {status.label}
        </Label>
      ))}
    </RadioGroup>
  );
}
