import { Phone } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import type { Pet } from '@/lib/types';

type PetContactsProps = {
  details: Pet['petDetails'];
  /** Label of the main button, e.g. "Call finder" for a found stray. */
  callLabel?: string;
};

/** Call buttons for the emergency and secondary contacts. */
export function PetContacts({
  details,
  callLabel = 'Call owner',
}: PetContactsProps) {
  const { emergencyContact, secondaryContact } = details;

  if (!emergencyContact && !secondaryContact) {
    return null;
  }

  return (
    <div className='flex flex-wrap gap-2'>
      {emergencyContact && (
        <a href={`tel:${emergencyContact}`} className={buttonVariants()}>
          <Phone />
          {callLabel}
        </a>
      )}
      {secondaryContact && (
        <a
          href={`tel:${secondaryContact}`}
          className={buttonVariants({ variant: 'outline' })}
        >
          <Phone />
          Secondary contact
        </a>
      )}
    </div>
  );
}
