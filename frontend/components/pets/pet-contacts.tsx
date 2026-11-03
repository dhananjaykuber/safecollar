import { Phone } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import type { Pet } from '@/lib/types';

/** Call buttons for the owner's emergency and secondary contacts. */
export function PetContacts({ details }: { details: Pet['petDetails'] }) {
  const { emergencyContact, secondaryContact } = details;

  if (!emergencyContact && !secondaryContact) {
    return null;
  }

  return (
    <div className='flex flex-wrap gap-2'>
      {emergencyContact && (
        <a href={`tel:${emergencyContact}`} className={buttonVariants()}>
          <Phone />
          Call owner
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
