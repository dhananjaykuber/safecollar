'use client';

import { useRouter } from 'next/navigation';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

export const STATUSES = [
  { value: 'missing', label: 'Missing', href: '/lost-and-found' },
  { value: 'found', label: 'Found', href: '/lost-and-found?status=found' },
] as const;

export type PetStatus = (typeof STATUSES)[number]['value'];

/** Radio buttons to switch Lost & Found between missing and found pets. */
export function StatusFilter({ current }: { current: PetStatus }) {
  const router = useRouter();

  // The status lives in the URL, so the filtered view can be shared.
  const handleChange = (value: PetStatus) => {
    const status = STATUSES.find((s) => s.value === value);

    if (status) {
      router.push(status.href, { scroll: false });
    }
  };

  return (
    <RadioGroup
      value={current}
      onValueChange={handleChange}
      aria-label='Filter by status'
      className='flex w-auto gap-6'
    >
      {STATUSES.map(({ value, label }) => (
        <Label key={value} className='cursor-pointer gap-2'>
          <RadioGroupItem value={value} />
          {label}
        </Label>
      ))}
    </RadioGroup>
  );
}
